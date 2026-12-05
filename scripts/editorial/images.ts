import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import { storage } from "../../src/lib/storage";
import { classifyFailure, retryAfterMs, sanitizeProviderCode } from "../../src/lib/provider-circuit";
import { ProviderPause, circuitFailure, circuitGate, circuitSuccess } from "./model";

// https://platform.openai.com/docs/pricing — image output tokens $40/M, text input $5/M.
sharp.cache(false);
sharp.concurrency(1);

export const imageModel = process.env.KITA_IMAGE_MODEL || "gpt-image-1";
const imageQuality = process.env.KITA_IMAGE_QUALITY === "low" ? "low" : "medium";
// A 1536x1024 image is billed as a fixed number of output tokens per quality level.
const outputTokens = { low: 400, medium: 1568 } as const;
// Separate from the text campaign: illustrations have their own lifetime and daily ceiling.
export const imageCapMicros = Math.round(Number(process.env.KITA_IMAGE_CAP_USD || 40) * 1e6);
export const imageDailyCapMicros = Math.round(Number(process.env.KITA_IMAGE_DAILY_CAP_USD || 5) * 1e6);
export const IMAGE_STAGE = "illustration";
export const imageCharge = (input: number, output: number) => 5 * input + 40 * output;

const STYLE =
  "Warm editorial illustration for an Israeli education magazine. Hand-made gouache and paper-cut texture, " +
  "soft daylight, gentle palette of cream, coral, teal and deep indigo, generous negative space, calm and optimistic. " +
  "Show the concrete activity or objects the article is about, in a believable Israeli home, kindergarten, classroom or campus. " +
  "People, if any, are small or seen from behind, diverse and not identifiable; no real or famous people. " +
  "Absolutely no text, letters, numbers, signs, logos, watermarks or user interfaces anywhere in the image.";

const CATEGORY_SCENE: Record<string, string> = {
  kindergarten: "a kindergarten play corner",
  parents: "a family home table",
  teachers: "a teacher preparing a lesson",
  elementary: "an elementary school classroom",
  secondary: "a high-school classroom or lab",
  exams: "a quiet study desk before an exam",
  students: "a university campus or library",
  holidays: "a seasonal Israeli holiday setting",
  enrichment: "a museum, nature or science outing",
  technology: "learners using simple technology thoughtfully",
};

export function illustrationPrompt(row: { title: string; intro: string; category: string; channel: string }) {
  const scene = CATEGORY_SCENE[row.category] ?? "a learning setting";
  return (
    STYLE +
    "\n\nSetting hint: " + scene + "." +
    "\nThe article (in Hebrew) is titled: «" + row.title.slice(0, 160) + "»." +
    "\nSummary (Hebrew): " + row.intro.slice(0, 420) +
    "\nIllustrate one clear, specific moment that matches this article. Landscape composition with the subject centred so it survives 16:9, 4:3 and square crops."
  );
}

/** Next article without an illustration: news first, newest first. */
export async function nextUnillustrated(db: PrismaClient) {
  const [row] = await db.$queryRaw<
    { slug: string; channel: string; category: string; title: string; intro: string }[]
  >`SELECT p.slug, p.channel, p.category, p.title, p.intro FROM "Publication" p
    LEFT JOIN "EditorialImage" i ON i.slug = p.slug
    WHERE p.status = 'PUBLISHED' AND p."publishedAt" <= now() AND i.slug IS NULL
      AND NOT EXISTS (SELECT 1 FROM "EditorialCharge" c WHERE c.task = 'image-' || p.slug
        AND c.result = 'REJECTED_PROMPT' AND c."createdAt" > now() - interval '7 days')
    ORDER BY (p.channel = 'news') DESC, p."publishedAt" DESC, p.slug
    LIMIT 1`;
  return row ?? null;
}

async function reserveImage(db: PrismaClient, task: string, reserve: number) {
  const now = new Date();
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(649052)::text`;
    const enabled = await tx.editorialSetting.findUnique({ where: { key: "auto-publish" } });
    if (enabled?.enabled === false) throw new ProviderPause(300000, "paused");
    const start = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
    const [row] = await tx.$queryRaw<{ life: bigint; day: bigint }[]>`
      SELECT COALESCE(sum(COALESCE("billedMicros", "reservedMicros")),0)::bigint AS life,
      COALESCE(sum(COALESCE("billedMicros", "reservedMicros")) FILTER (WHERE "createdAt" >= ${start}),0)::bigint AS day
      FROM "EditorialCharge" WHERE stage = ${IMAGE_STAGE}`;
    if (Number(row.life) + reserve > imageCapMicros) throw new ProviderPause(86400000, "image-budget");
    if (Number(row.day) + reserve > imageDailyCapMicros) throw new ProviderPause(3600000, "image-daily-budget");
    return tx.editorialCharge.create({
      data: { task, stage: IMAGE_STAGE, model: imageModel, month: now.toISOString().slice(0, 7), reservedMicros: reserve },
    });
  });
}

/** Draws and stores one illustration. Returns false when every article already has one. */
export async function imageCycle(db: PrismaClient, fetcher: typeof fetch = fetch): Promise<boolean> {
  const key = process.env.OPENAI_API_KEY;
  if (!key || process.env.KITA_EDITORIAL_MODEL === "off" || process.env.KITA_EDITORIAL_IMAGES === "off")
    throw new ProviderPause(3600000, "images-disabled");
  const row = await nextUnillustrated(db);
  if (!row) return false;
  // Same account and billing as the text tracks: a quota refusal there means images fail too.
  await circuitGate(db);
  const prompt = illustrationPrompt(row);
  const reserve = imageCharge(Buffer.byteLength(prompt) + 64, Math.ceil(outputTokens[imageQuality]));
  const receipt = await reserveImage(db, "image-" + row.slug, reserve);
  const update = (data: { result: string; billedMicros?: number; inputTokens?: number; outputTokens?: number }) =>
    db.editorialCharge.update({ where: { id: receipt.id }, data });
  let res: Response;
  try {
    res = await fetcher("https://api.openai.com/v1/images/generations", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(180000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: imageModel,
        prompt,
        size: "1536x1024",
        quality: imageQuality,
        output_format: "webp",
        output_compression: 82,
        n: 1,
      }),
    });
  } catch {
    await update({ result: "UNCONFIRMED" });
    const delay = await circuitFailure(db, "transient", null, null);
    throw new ProviderPause(delay, "image-transport");
  }
  if (!res.ok) {
    const code = sanitizeProviderCode(await res.json().catch(() => null));
    await update({ result: "HTTP_" + res.status + (code ? ":" + code : ""), billedMicros: 0 });
    const category = classifyFailure(res.status, code);
    // Quota, rate and outages are account-wide; an image-only refusal (e.g. model access or a
    // moderation rejection) must not stop the text tracks, so it pauses only this track.
    if (category === "quota" || category === "rate" || category === "transient") {
      const delay = await circuitFailure(db, category, code, retryAfterMs(res.headers.get("retry-after")));
      throw new ProviderPause(delay, "image-provider-" + res.status + (code ? ":" + code : ""));
    }
    if (res.status === 400) {
      // A refused prompt keeps its generated cover and is skipped for 7 days; the queue moves on.
      await update({ result: "REJECTED_PROMPT", billedMicros: 0 });
      console.info("Editorial illustration refused", row.slug, code ?? "");
      return true;
    }
    throw new ProviderPause(6 * 3600000, "image-provider-" + res.status + (code ? ":" + code : ""));
  }
  const body = await res.json();
  const b64 = body?.data?.[0]?.b64_json;
  const inCount = body?.usage?.input_tokens,
    outCount = body?.usage?.output_tokens;
  if (typeof b64 !== "string" || !Number.isSafeInteger(inCount) || !Number.isSafeInteger(outCount)) {
    await update({ result: "USAGE_UNKNOWN" });
    throw new ProviderPause(3600000, "image-unreported-usage");
  }
  await circuitSuccess(db);
  await update({ result: "METERED", inputTokens: inCount, outputTokens: outCount, billedMicros: imageCharge(inCount, outCount) });
  // Re-encode: strips metadata and guarantees the stored master is a real 1536x1024 WebP.
  const master = await sharp(Buffer.from(b64, "base64"))
    .resize(1536, 1024, { fit: "cover" })
    .webp({ quality: 82 })
    .toBuffer();
  const version = createHash("sha256").update(master).digest("hex").slice(0, 12);
  const path = "editorial-images/" + row.channel + "/" + row.slug + "-" + version + ".webp";
  await storage.put(path, master);
  await db.editorialImage.upsert({
    where: { slug: row.slug },
    create: { slug: row.slug, channel: row.channel, path, version, model: imageModel, width: 1536, height: 1024 },
    update: { path, version, model: imageModel, width: 1536, height: 1024 },
  });
  console.info("Editorial illustration stored", row.channel, row.slug);
  return true;
}

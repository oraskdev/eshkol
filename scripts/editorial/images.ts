import type { PrismaClient } from "@prisma/client";
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { classifyFailure, retryAfterMs, sanitizeProviderCode } from "../../src/lib/provider-circuit";
import { diskSpace, storageRoot, minFreeBytes } from "../../src/lib/storage-usage";
import { readLocal, saveStoredFile } from "../../src/lib/stored-files";
import { ProviderPause, circuitFailure, circuitGate, circuitSuccess } from "./model";

// Illustrations come from xAI only (the owner's choice); the text tracks keep their own provider.
// Prices from https://api.x.ai/v1/image-generation-models: grok-imagine-image-2.0 low 1.5k = $0.05.
export const IMAGE_PROVIDER = "xai";
export const imageModel = process.env.KITA_IMAGE_MODEL || "grok-imagine-image-2.0";
const imageQuality = process.env.KITA_IMAGE_QUALITY || "low";
const imageResolution = process.env.KITA_IMAGE_RESOLUTION || "1.5k";
const expectedMicros = Math.round(Number(process.env.KITA_IMAGE_PRICE_USD || 0.05) * 1e6);
// Separate from the text campaign: illustrations have their own lifetime and daily ceiling.
export const imageCapMicros = Math.round(Number(process.env.KITA_IMAGE_CAP_USD || 40) * 1e6);
export const imageDailyCapMicros = Math.round(Number(process.env.KITA_IMAGE_DAILY_CAP_USD || 15) * 1e6);
export const IMAGE_STAGE = "illustration";
// xAI reports cost in ticks of 1e-10 USD; 1 micro-dollar = 10,000 ticks.
export const ticksToMicros = (ticks: number) => Math.ceil(ticks / 10_000);
const MASTER = [1600, 900] as const;
// Persisted like the provider breakers (one ProviderCircuit row), but for the local disk: when
// STORAGE_DIR cannot take a write, image rendering stops for 6 hours instead of buying a new
// illustration every cycle and failing to store it.
export const STORAGE_CIRCUIT = "editorial-storage";
export const STORAGE_PAUSE_MS = 6 * 3600000;
// Keep this much free for user uploads; illustrations are optional, uploads are not.
export { minFreeBytes };
// Paid attempts per story per 7 days that ended without a stored image. A story that keeps
// failing is skipped instead of being re-bought forever.
export const maxImageAttempts = () => Math.max(1, Number(process.env.KITA_IMAGE_MAX_ATTEMPTS || 3));
export const LOST_RESULTS = ["METERED", "STORAGE_FAILED", "RENDER_FAILED"];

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
      AND (SELECT count(*) FROM "EditorialCharge" c WHERE c.task = 'image-' || p.slug
        AND c.stage = ${IMAGE_STAGE} AND c.result = ANY(${LOST_RESULTS})
        AND c."createdAt" > now() - interval '7 days') < ${maxImageAttempts()}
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
      COALESCE(sum(COALESCE("billedMicros", "reservedMicros")) FILTER (WHERE "createdAt" >= (${start}::timestamptz AT TIME ZONE 'UTC')),0)::bigint AS day
      FROM "EditorialCharge" WHERE stage = ${IMAGE_STAGE}`;
    if (Number(row.life) + reserve > imageCapMicros) throw new ProviderPause(86400000, "image-budget");
    if (Number(row.day) + reserve > imageDailyCapMicros) throw new ProviderPause(3600000, "image-daily-budget");
    return tx.editorialCharge.create({
      data: { task, stage: IMAGE_STAGE, model: imageModel, month: now.toISOString().slice(0, 7), reservedMicros: reserve },
    });
  });
}

function childEnv(): NodeJS.ProcessEnv {
  const env: Record<string, string> = { MALLOC_ARENA_MAX: "2" };
  for (const k of ["PATH", "NODE_ENV", "STORAGE_DIR"]) if (process.env[k]) env[k] = process.env[k]!;
  return env as unknown as NodeJS.ProcessEnv;
}

class StorageWriteFailure extends Error {}
function storageCode(out: string) {
  try {
    const code = (JSON.parse(out) as { storageError?: unknown }).storageError;
    return typeof code === "string" ? code : "write_failed";
  } catch {
    return "write_failed";
  }
}

/** Opens the storage breaker for 6 hours and returns the pause to throw (one log line per pause). */
export async function pauseForStorage(db: PrismaClient, code: string, now = new Date()) {
  const retryAt = new Date(+now + STORAGE_PAUSE_MS);
  const prev = await db.providerCircuit.findUnique({ where: { provider: STORAGE_CIRCUIT } });
  const data = {
    state: "open",
    category: "storage-full",
    code: code.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 40) || "write_failed",
    openedAt: prev?.state === "open" && prev.openedAt ? prev.openedAt : now,
    retryAt,
    failures: (prev?.state === "open" ? prev.failures : 0) + 1,
    lastFailureAt: now,
  };
  await db.providerCircuit.upsert({ where: { provider: STORAGE_CIRCUIT }, create: { provider: STORAGE_CIRCUIT, ...data }, update: data });
  return new ProviderPause(
    STORAGE_PAUSE_MS,
    "storage-full " + data.code + ": STORAGE_DIR cannot take new images; image rendering paused 6h until " + retryAt.toISOString(),
  );
}

async function renderInChild(image: Buffer, channel: string, slug: string) {
  const dir = await mkdtemp(join(tmpdir(), "kita-img-"));
  const input = join(dir, "in");
  try {
    await writeFile(input, image);
    const out = await new Promise<string>((resolve, reject) => {
      const child = spawn(process.execPath, [join(process.cwd(), "scripts/editorial/render-image.mjs"), "master", input, channel, slug], {
        env: childEnv(),
        stdio: ["ignore", "pipe", "inherit"],
      });
      let text = "";
      child.stdout!.on("data", (d: Buffer) => (text += d));
      child.on("error", reject);
      child.on("exit", (code) =>
        code === 0 ? resolve(text) : reject(code === 3 ? new StorageWriteFailure(storageCode(text)) : new Error("render-image exit " + code)),
      );
    });
    const parsed = JSON.parse(out) as { path: string; version: string };
    if (!/^[a-f0-9]{12}$/.test(parsed.version)) throw new Error("render-image output");
    return parsed;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** Draws and stores one illustration. Returns false when every article already has one. */
export async function imageCycle(db: PrismaClient, fetcher: typeof fetch = fetch): Promise<boolean> {
  const key = process.env.XAI_API_KEY;
  if (!key || process.env.KITA_EDITORIAL_IMAGES === "off")
    throw new ProviderPause(3600000, "images-disabled");
  // A full disk pauses the track before anything is bought.
  await circuitGate(db, Date.now(), STORAGE_CIRCUIT);
  const row = await nextUnillustrated(db);
  if (!row) return false;
  const space = await diskSpace(storageRoot()).catch(() => null);
  if (space && space.available < minFreeBytes()) throw await pauseForStorage(db, "low_space");
  await circuitGate(db, Date.now(), IMAGE_PROVIDER);
  const prompt = illustrationPrompt(row);
  // Reserve a margin above the list price; the receipt settles at the reported cost.
  const reserve = Math.ceil(expectedMicros * 1.2);
  const receipt = await reserveImage(db, "image-" + row.slug, reserve);
  const update = (data: { result: string; billedMicros?: number; inputTokens?: number; outputTokens?: number }) =>
    db.editorialCharge.update({ where: { id: receipt.id }, data });
  let res: Response;
  try {
    res = await fetcher("https://api.x.ai/v1/images/generations", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(180000),
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: imageModel,
        prompt,
        n: 1,
        response_format: "b64_json",
        aspect_ratio: "16:9",
        resolution: imageResolution,
        quality: imageQuality,
      }),
    });
  } catch {
    await update({ result: "UNCONFIRMED" });
    const delay = await circuitFailure(db, "transient", null, null, new Date(), IMAGE_PROVIDER);
    throw new ProviderPause(delay, "image-transport");
  }
  if (!res.ok) {
    const code = sanitizeProviderCode(await res.json().catch(() => null));
    await update({ result: "HTTP_" + res.status + (code ? ":" + code : ""), billedMicros: 0 });
    const category = classifyFailure(res.status, code);
    if (category) {
      const delay = await circuitFailure(db, category, code, retryAfterMs(res.headers.get("retry-after")), new Date(), IMAGE_PROVIDER);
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
  const ticks = body?.usage?.cost_in_usd_ticks;
  if (typeof b64 !== "string" || !Number.isSafeInteger(ticks) || ticks < 0) {
    await update({ result: "USAGE_UNKNOWN" });
    throw new ProviderPause(3600000, "image-unreported-usage");
  }
  await circuitSuccess(db, new Date(), IMAGE_PROVIDER);
  await update({ result: "METERED", billedMicros: ticksToMicros(ticks) });
  // Decode/resize in a short-lived child process: it writes the master and every served crop,
  // then exits and returns its memory. The shared 512 MB container was OOM-killed otherwise.
  let rendered: { path: string; version: string };
  try {
    rendered = await renderInChild(Buffer.from(b64, "base64"), row.channel, row.slug);
  } catch (e) {
    // The image is paid for but could not be stored. Record it (it counts towards the per-story
    // attempt cap) and back off; never loop straight into buying another one.
    if (e instanceof StorageWriteFailure) {
      await update({ result: "STORAGE_FAILED" });
      throw await pauseForStorage(db, e.message);
    }
    await update({ result: "RENDER_FAILED" });
    throw new ProviderPause(15 * 60000, "image-render-failed");
  }
  const { path, version } = rendered;
  // The master is paid for and not regenerable: keep it in the database (the local file is a cache).
  try {
    const master = await readLocal(path);
    if (!master) throw new Error("master missing after render");
    await saveStoredFile(db, path, master);
  } catch (e) {
    await update({ result: "STORAGE_FAILED" });
    throw await pauseForStorage(db, e instanceof Error ? e.message.slice(0, 60) : "database");
  }
  await db.editorialImage.upsert({
    where: { slug: row.slug },
    create: { slug: row.slug, channel: row.channel, path, version, model: imageModel, width: MASTER[0], height: MASTER[1] },
    update: { path, version, model: imageModel, width: MASTER[0], height: MASTER[1] },
  });
  await db.providerCircuit.updateMany({
    where: { provider: STORAGE_CIRCUIT, state: "open" },
    data: { state: "closed", category: null, code: null, retryAt: null, failures: 0, lastSuccessAt: new Date() },
  });
  console.info("Editorial illustration stored", row.channel, row.slug);
  return true;
}

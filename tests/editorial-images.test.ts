import { withJerusalemSession } from "./editorial-charge-zone";
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import { illustrationPrompt, imageCycle, IMAGE_STAGE, nextUnillustrated, STORAGE_CIRCUIT, STORAGE_PAUSE_MS } from "../scripts/editorial/images";
import { ProviderPause } from "../scripts/editorial/model";

const db = new PrismaClient();
const dir = mkdtempSync(path.join(tmpdir(), "kita-img-"));
const slugs = ["test-img-news-a", "test-img-news-b"];

async function fixture(slug: string, publishedAt: Date) {
  await db.publication.create({
    data: {
      slug,
      channel: "news",
      category: "kindergarten",
      title: "בדיקת איור לכתבה " + slug,
      intro: "תקציר בדיקה לכתבה על פעילות מיון צורות בגן.",
      sections: [],
      resource: "x",
      origin: "בדיקה",
      evidence: [],
      status: "PUBLISHED",
      version: "1",
      publishedAt,
    },
  });
}
const reply = async (status = 200, body?: unknown) => {
  const jpg = await sharp({ create: { width: 1792, height: 1008, channels: 3, background: "#cc8844" } }).jpeg().toBuffer();
  return Response.json(body ?? { data: [{ b64_json: jpg.toString("base64"), mime_type: "image/jpeg" }], usage: { cost_in_usd_ticks: 500000000 } }, { status });
};
async function cleanup() {
  await db.editorialImage.deleteMany({ where: { slug: { in: slugs } } });
  await db.publication.deleteMany({ where: { slug: { in: slugs } } });
  await db.editorialCharge.deleteMany({ where: { stage: IMAGE_STAGE } });
  await db.providerCircuit.deleteMany();
}
beforeAll(() => {
  vi.stubEnv("STORAGE_DIR", dir);
});
beforeEach(async () => {
  await cleanup();
  vi.stubEnv("STORAGE_DIR", dir);
  vi.stubEnv("XAI_API_KEY", "test-fixture");
  // Both timestamps share one clock reading, even when a DB write takes over a second.
  const now = Date.now();
  await fixture(slugs[0], new Date(now - 1000));
  await fixture(slugs[1], new Date(now - 2000));
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await cleanup();
});
afterAll(async () => {
  await db.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

it("counts an image reservation at UTC midnight in a non-UTC database session", async () => {
  const { imageDailyCapMicros, imageCycle } = await import("../scripts/editorial/images");
  const provider = vi.fn();
  await withJerusalemSession(async (session, midnight) => {
    await session.editorialCharge.create({ data: {
      task: "test-image-midnight", stage: IMAGE_STAGE, model: "grok-image",
      month: midnight.toISOString().slice(0, 7), createdAt: midnight, reservedMicros: imageDailyCapMicros,
    } });
    await expect(imageCycle(session, provider as unknown as typeof fetch)).rejects.toThrow("image-daily-budget");
    expect(provider).not.toHaveBeenCalled();
  });
});

it("asks for a text-free, crop-safe illustration of the specific article", () => {
  const p = illustrationPrompt({ title: "מיון צורות", intro: "תקציר", category: "kindergarten", channel: "news" });
  expect(p).toContain("no text");
  expect(p).toContain("מיון צורות");
  expect(p).toContain("kindergarten");
  expect(p).toMatch(/16:9, 4:3 and square/);
});

it("illustrates the newest news story first with xAI, meters the reported cost and stores a 1600x900 master", async () => {
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    expect(url).toBe("https://api.x.ai/v1/images/generations");
    const body = JSON.parse(String(init?.body));
    expect(body).toMatchObject({ model: "grok-imagine-image-2.0", aspect_ratio: "16:9", resolution: "1.5k", n: 1, response_format: "b64_json" });
    expect(await db.editorialCharge.count({ where: { stage: IMAGE_STAGE, result: "RESERVED" } })).toBe(1);
    return reply();
  });
  expect(await imageCycle(db, fetcher as unknown as typeof fetch)).toBe(true);
  const image = await db.editorialImage.findUniqueOrThrow({ where: { slug: slugs[0] } });
  expect(image.path).toMatch(/^editorial-images\/news\/test-img-news-a-[a-f0-9]{12}\.webp$/);
  const meta = await sharp(path.join(dir, image.path)).metadata();
  expect([meta.format, meta.width, meta.height]).toEqual(["webp", 1600, 900]);
  const charge = await db.editorialCharge.findFirstOrThrow({ where: { task: "image-" + slugs[0] } });
  expect(charge.result).toBe("METERED");
  expect(charge.billedMicros).toBe(50_000); // $0.05
});

it("opens the xAI breaker on a refusal without touching the text provider, and stores nothing", async () => {
  const fetcher = vi.fn(async () => reply(429, { code: "rate_limited", error: "secret detail" }));
  await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow(/image-provider-429/);
  expect(await db.editorialImage.count({ where: { slug: { in: slugs } } })).toBe(0);
  expect((await db.providerCircuit.findUniqueOrThrow({ where: { provider: "xai" } })).state).toBe("open");
  expect(await db.providerCircuit.findUnique({ where: { provider: "openai" } })).toBeNull();
  // While the breaker is open no further request is sent.
  await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow(/circuit-/);
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("does nothing without the xAI key, even when the text provider key exists", async () => {
  vi.stubEnv("XAI_API_KEY", "");
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  const fetcher = vi.fn();
  await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow("images-disabled");
  expect(fetcher).not.toHaveBeenCalled();
});

it("skips a refused prompt and moves on to the next story without touching the shared breaker", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(await reply(400, { error: { code: "moderation_blocked" } }))
    .mockResolvedValueOnce(await reply());
  expect(await imageCycle(db, fetcher as unknown as typeof fetch)).toBe(true);
  expect(await imageCycle(db, fetcher as unknown as typeof fetch)).toBe(true);
  expect(await db.editorialImage.findUnique({ where: { slug: slugs[0] } })).toBeNull();
  expect(await db.editorialImage.findUnique({ where: { slug: slugs[1] } })).not.toBeNull();
  expect(await db.providerCircuit.count({ where: { state: "open" } })).toBe(0);
});

it("never exceeds the illustration ceiling", async () => {
  vi.stubEnv("KITA_IMAGE_CAP_USD", "0.01");
  vi.resetModules();
  const { imageCycle: capped } = await import("../scripts/editorial/images");
  const fetcher = vi.fn();
  await expect(capped(db, fetcher as unknown as typeof fetch)).rejects.toThrow("image-budget");
  expect(fetcher).not.toHaveBeenCalled();
});

it("serves a unique cover until the illustration exists, then crops the illustration per ratio", async () => {
  const { GET } = await import("../src/app/media/editorial/[slug]/[file]/route");
  const get = async (slug: string, file: string, v = "cover") =>
    GET(new Request("https://kitaalef.com/media/editorial/" + slug + "/" + file + "?v=" + v), {
      params: Promise.resolve({ slug, file }),
    });
  const a = await get(slugs[0], "wide.webp"),
    b = await get(slugs[1], "wide.webp");
  expect(a.headers.get("content-type")).toBe("image/webp");
  const [ba, bb] = [Buffer.from(await a.arrayBuffer()), Buffer.from(await b.arrayBuffer())];
  expect((await sharp(ba).metadata()).width).toBe(1200);
  expect(ba.equals(bb)).toBe(false);
  expect((await get(slugs[0], "huge.webp")).status).toBe(404);
  expect((await get("test-img-missing", "wide.webp")).status).toBe(404);

  await imageCycle(db, vi.fn(async () => reply()) as unknown as typeof fetch);
  const { version } = await db.editorialImage.findUniqueOrThrow({ where: { slug: slugs[0] } });
  const { WATERMARK_REVISION } = await import("../src/lib/editorial/images");
  const square = await get(slugs[0], "square.webp", version + "-" + WATERMARK_REVISION);
  const squareBytes = Buffer.from(await square.arrayBuffer());
  const meta = await sharp(squareBytes).metadata();
  expect([meta.width, meta.height]).toEqual([1200, 1200]);
  expect(square.headers.get("cache-control")).toContain("immutable");
  // The logo pill sits in the bottom-left corner: its padding is near-white.
  const { data } = await sharp(squareBytes).extract({ left: 150, top: 1094, width: 4, height: 4 }).raw().toBuffer({ resolveWithObject: true });
  expect(Math.min(...data)).toBeGreaterThan(200);
  // A pre-watermark version string no longer earns the immutable cache.
  expect((await get(slugs[0], "square.webp", version)).headers.get("cache-control")).not.toContain("immutable");
});

it("keeps the watermark revision in step between the renderer and the served URLs", async () => {
  const { WATERMARK_REVISION, storyImage } = await import("../src/lib/editorial/images");
  // @ts-expect-error plain ESM script without types
  const renderer = await import("../scripts/editorial/render-image.mjs").catch(() => null);
  expect(renderer?.WATERMARK_REVISION).toBe(WATERMARK_REVISION);
  expect(storyImage("a-story", "wide", "abcdef123456")).toContain("v=abcdef123456-" + WATERMARK_REVISION);
});

it("keeps the child renderer's crop sizes in step with the served ratios", async () => {
  const { IMAGE_RATIOS } = await import("../src/lib/editorial/images");
  // @ts-expect-error plain ESM script without types
  const { RATIOS } = await import("../scripts/editorial/render-image.mjs").catch(() => ({ RATIOS: null }));
  expect(RATIOS ?? null).not.toBeNull();
  expect(Object.fromEntries(Object.entries(RATIOS).map(([k, v]) => [k, [...(v as number[])]]))).toEqual(
    Object.fromEntries(Object.entries(IMAGE_RATIOS).map(([k, v]) => [k, [...v]])),
  );
});

describe("a full or broken STORAGE_DIR", () => {
  let broken: string;
  beforeEach(() => {
    broken = mkdtempSync(path.join(tmpdir(), "kita-img-full-"));
    vi.stubEnv("STORAGE_DIR", broken);
  });
  afterEach(() => rmSync(broken, { recursive: true, force: true }));

  it("pauses image rendering for 6 hours on a storage write error, persists it, and buys nothing more", async () => {
    // A file where the masters folder should be: every write fails (ENOTDIR here; ENOSPC in
    // production) and the renderer exits 3 with the errno code.
    writeFileSync(path.join(broken, "editorial-images"), "");
    const fetcher = vi.fn(async () => reply());
    const err = await imageCycle(db, fetcher as unknown as typeof fetch).catch((e) => e);
    expect(err).toBeInstanceOf(ProviderPause);
    expect(err.message).toMatch(/^storage-full enotdir: STORAGE_DIR cannot take new images; image rendering paused 6h until /);
    expect(err.delayMs).toBe(STORAGE_PAUSE_MS);
    const circuit = await db.providerCircuit.findUniqueOrThrow({ where: { provider: STORAGE_CIRCUIT } });
    expect([circuit.state, circuit.category, circuit.code]).toEqual(["open", "storage-full", "enotdir"]);
    expect(+circuit.retryAt! - Date.now()).toBeGreaterThan(STORAGE_PAUSE_MS - 60000);
    // The paid image is recorded as lost, and nothing is left on disk.
    const charge = await db.editorialCharge.findFirstOrThrow({ where: { task: "image-" + slugs[0] } });
    expect([charge.result, charge.billedMicros]).toEqual(["STORAGE_FAILED", 50_000]);
    expect(await db.editorialImage.count({ where: { slug: { in: slugs } } })).toBe(0);
    // While paused: no new request, no new hash, one short reason.
    await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow("circuit-storage-full");
    expect(fetcher).toHaveBeenCalledTimes(1);
    // The xAI breaker is untouched by a disk problem.
    expect(await db.providerCircuit.findUnique({ where: { provider: "xai" } })).toMatchObject({ state: "closed" });
  });

  it("removes the master again when its crops cannot be written, so no orphan stays behind", async () => {
    writeFileSync(path.join(broken, "editorial-crops"), "");
    await expect(imageCycle(db, vi.fn(async () => reply()) as unknown as typeof fetch)).rejects.toThrow(/storage-full/);
    expect(readdirSync(path.join(broken, "editorial-images", "news"))).toEqual([]);
  });

  it("checks free space before buying an illustration", async () => {
    vi.stubEnv("KITA_STORAGE_MIN_FREE_MB", String(1024 * 1024 * 1024)); // 1 PB
    const fetcher = vi.fn();
    await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow(/^storage-full low_space/);
    expect(fetcher).not.toHaveBeenCalled();
    expect(await db.editorialCharge.count({ where: { stage: IMAGE_STAGE } })).toBe(0);
    expect((await db.providerCircuit.findUniqueOrThrow({ where: { provider: STORAGE_CIRCUIT } })).state).toBe("open");
  });

  it("resumes after the pause once the disk has room, and closes the storage breaker", async () => {
    await db.providerCircuit.create({
      data: { provider: STORAGE_CIRCUIT, state: "open", category: "storage-full", code: "enospc", retryAt: new Date(Date.now() - 1000), failures: 1 },
    });
    expect(await imageCycle(db, vi.fn(async () => reply()) as unknown as typeof fetch)).toBe(true);
    expect((await db.providerCircuit.findUniqueOrThrow({ where: { provider: STORAGE_CIRCUIT } })).state).toBe("closed");
  });
});

it("stops buying images for a story after 3 lost attempts in 7 days", async () => {
  for (const result of ["METERED", "STORAGE_FAILED", "RENDER_FAILED"])
    await db.editorialCharge.create({
      data: { task: "image-" + slugs[0], stage: IMAGE_STAGE, model: "m", month: "2026-12", reservedMicros: 60000, billedMicros: 50000, result },
    });
  const next = await nextUnillustrated(db);
  expect(next?.slug).toBe(slugs[1]);
});

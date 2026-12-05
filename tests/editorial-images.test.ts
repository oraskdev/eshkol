import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";
import { illustrationPrompt, imageCycle, IMAGE_STAGE } from "../scripts/editorial/images";

const db = new PrismaClient();
const dir = mkdtempSync(path.join(tmpdir(), "kita-img-"));
const slugs = ["test-img-news-a", "test-img-news-b"];

async function fixture(slug: string, offsetMs: number) {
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
      publishedAt: new Date(Date.now() - offsetMs),
    },
  });
}
const reply = async (status = 200, body?: unknown) => {
  const png = await sharp({ create: { width: 1536, height: 1024, channels: 3, background: "#cc8844" } }).png().toBuffer();
  return Response.json(body ?? { data: [{ b64_json: png.toString("base64") }], usage: { input_tokens: 300, output_tokens: 1568 } }, { status });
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
  vi.stubEnv("OPENAI_API_KEY", "test-fixture");
  await fixture(slugs[0], 1000);
  await fixture(slugs[1], 2000);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await cleanup();
});
afterAll(async () => {
  await db.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

it("asks for a text-free, crop-safe illustration of the specific article", () => {
  const p = illustrationPrompt({ title: "מיון צורות", intro: "תקציר", category: "kindergarten", channel: "news" });
  expect(p).toContain("no text");
  expect(p).toContain("מיון צורות");
  expect(p).toContain("kindergarten");
  expect(p).toMatch(/16:9, 4:3 and square/);
});

it("illustrates the newest news story first, meters the call and stores a 1536x1024 master", async () => {
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    expect(url).toBe("https://api.openai.com/v1/images/generations");
    const body = JSON.parse(String(init?.body));
    expect(body).toMatchObject({ size: "1536x1024", n: 1 });
    expect(await db.editorialCharge.count({ where: { stage: IMAGE_STAGE, result: "RESERVED" } })).toBe(1);
    return reply();
  });
  expect(await imageCycle(db, fetcher as unknown as typeof fetch)).toBe(true);
  const image = await db.editorialImage.findUniqueOrThrow({ where: { slug: slugs[0] } });
  expect(image.path).toMatch(/^editorial-images\/news\/test-img-news-a-[a-f0-9]{12}\.webp$/);
  const meta = await sharp(path.join(dir, image.path)).metadata();
  expect([meta.format, meta.width, meta.height]).toEqual(["webp", 1536, 1024]);
  const charge = await db.editorialCharge.findFirstOrThrow({ where: { task: "image-" + slugs[0] } });
  expect(charge.result).toBe("METERED");
  expect(charge.billedMicros).toBe(5 * 300 + 40 * 1568);
});

it("opens the shared breaker on an exhausted balance and stores nothing", async () => {
  const fetcher = vi.fn(async () =>
    reply(429, { error: { code: "insufficient_quota", type: "insufficient_quota", message: "secret detail" } }),
  );
  await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow(/image-provider-429:insufficient_quota/);
  expect(await db.editorialImage.count({ where: { slug: { in: slugs } } })).toBe(0);
  expect((await db.providerCircuit.findUniqueOrThrow({ where: { provider: "openai" } })).category).toBe("quota");
  // While the breaker is open no further request is sent.
  await expect(imageCycle(db, fetcher as unknown as typeof fetch)).rejects.toThrow(/circuit-quota/);
  expect(fetcher).toHaveBeenCalledTimes(1);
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
  const square = await get(slugs[0], "square.webp", version);
  const meta = await sharp(Buffer.from(await square.arrayBuffer())).metadata();
  expect([meta.width, meta.height]).toEqual([1200, 1200]);
  expect(square.headers.get("cache-control")).toContain("immutable");
});

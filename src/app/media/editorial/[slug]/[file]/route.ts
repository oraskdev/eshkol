import { spawn } from "node:child_process";
import path from "node:path";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";
import { coverVersion, IMAGE_RATIOS, WATERMARK_REVISION, type ImageRatio } from "@/lib/editorial/images";

// Must match COVER_REVISION in scripts/editorial/render-image.mjs.
const COVER_REVISION = "c2";
// Image work never runs inside the web process: a short-lived child renders just the requested
// variant. Duplicate misses share work while distinct variants remain serialized.
let queue: Promise<unknown> = Promise.resolve();
// When the disk is full (renderer exit 3) skip new renders for a while instead of spawning a
// child for every image request; misses answer 503 + Retry-After until then.
let storageBlockedUntil = 0;
const pending = new Map<string, Promise<void>>();
function render(key: string, args: string[]) {
  const active = pending.get(key);
  if (active) return active;
  if (Date.now() < storageBlockedUntil) return Promise.reject(new Error("storage full"));
  const job = async () => {
    // The publisher may have filled the cache while this job waited.
    if (await storage.get(key)) return;
    if (Date.now() < storageBlockedUntil) throw new Error("storage full");
    return new Promise<void>((resolve, reject) => {
      const env: Record<string, string> = { MALLOC_ARENA_MAX: "2" };
      for (const k of ["PATH", "NODE_ENV", "STORAGE_DIR"]) if (process.env[k]) env[k] = process.env[k]!;
      const child = spawn(
        process.execPath,
        [path.join(/*turbopackIgnore: true*/ process.cwd(), "scripts/editorial/render-image.mjs"), ...args],
        { env: env as unknown as NodeJS.ProcessEnv, stdio: ["ignore", "ignore", "inherit"] },
      );
      child.on("error", reject);
      child.on("exit", (code) => {
        if (code === 0) return resolve();
        if (code === 3) storageBlockedUntil = Date.now() + 5 * 60_000;
        reject(new Error("render-image exit " + code));
      });
    });
  };
  const run = queue.then(job, job).finally(() => pending.delete(key));
  pending.set(key, run);
  queue = run.catch(() => undefined);
  return run;
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const ratio = file.replace(/\.webp$/, "") as ImageRatio;
  if (!Object.hasOwn(IMAGE_RATIOS, ratio) || !/^[a-z0-9-]{1,120}$/.test(slug)) return new Response(null, { status: 404 });
  const pub = await prisma.publication.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { category: true },
  });
  if (!pub) return new Response(null, { status: 404 });
  const image = await prisma.editorialImage.findUnique({ where: { slug }, select: { path: true, version: true } });
  const key = "editorial-crops/" + slug + "/" + ratio + "-" + (image ? image.version + "-" + WATERMARK_REVISION : coverVersion(slug) ?? COVER_REVISION) + ".webp";
  let body = await storage.get(key);
  if (!body) {
    // The renderer reads the master from the local cache; fetch it from the database first.
    if (image) await storage.get(image.path);
    await render(key, image ? ["crops", image.path, slug, image.version, ratio] : ["cover", slug, pub.category, ratio]).catch(() => undefined);
    body = await storage.get(key);
  }
  if (!body) return new Response(null, { status: 503, headers: { "Retry-After": "30" } });
  const requested = new URL(req.url).searchParams.get("v");
  // A versioned URL never changes content; the cover URL is replaced once the illustration exists.
  const cache = image && requested === image.version + "-" + WATERMARK_REVISION
    ? "public, max-age=31536000, immutable"
    : "public, max-age=3600, stale-while-revalidate=86400";
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/webp", "Cache-Control": cache, "X-Content-Type-Options": "nosniff" },
  });
}

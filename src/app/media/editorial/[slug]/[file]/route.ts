import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { prisma } from "@/lib/db";
import { storage } from "@/lib/storage";
import { IMAGE_RATIOS, type ImageRatio } from "@/lib/editorial/images";

// The web instance has 512 MB. Render each crop once, one at a time, and keep it on disk:
// a list page asks for dozens of images at once and parallel decodes exhausted memory.
sharp.cache(false);
sharp.concurrency(1);
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => undefined);
  return run;
}
const COVER_REVISION = "c1";

const CATEGORIES = new Set([
  "elementary", "enrichment", "exams", "holidays", "kindergarten",
  "parents", "secondary", "students", "teachers", "technology",
]);

// Until an article has its own illustration it gets a cover that is still unique per article:
// its section artwork with a slug-derived hue, mirror and crop, so no two articles share pixels.
async function fallbackCover(slug: string, category: string, w: number, h: number) {
  const file = path.join(process.cwd(), "public/editorial", (CATEGORIES.has(category) ? category : "enrichment") + ".webp");
  const hash = createHash("sha256").update(slug).digest();
  let img = sharp(await readFile(file)).modulate({ hue: (hash[0] % 70) - 35, saturation: 0.9 + (hash[1] % 30) / 100 });
  if (hash[2] % 2) img = img.flop();
  const base = await img.resize(1400, 735, { fit: "cover" }).toBuffer();
  const dx = hash[3] % 120, dy = hash[4] % 60;
  return sharp(base)
    .extract({ left: dx, top: dy, width: 1400 - 120, height: 735 - 60 })
    .resize(w, h, { fit: "cover", position: "centre" })
    .webp({ quality: 80 })
    .toBuffer();
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params;
  const ratio = file.replace(/\.webp$/, "") as ImageRatio;
  if (!(ratio in IMAGE_RATIOS) || !/^[a-z0-9-]{1,120}$/.test(slug)) return new Response(null, { status: 404 });
  const [w, h] = IMAGE_RATIOS[ratio];
  const pub = await prisma.publication.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { category: true },
  });
  if (!pub) return new Response(null, { status: 404 });
  const image = await prisma.editorialImage.findUnique({ where: { slug }, select: { path: true, version: true } });
  const cached = "editorial-crops/" + slug + "/" + ratio + "-" + (image ? image.version : COVER_REVISION) + ".webp";
  let body = await storage.get(cached);
  if (!body)
    body = await serial(async () => {
      const again = await storage.get(cached);
      if (again) return again;
      const master = image ? await storage.get(image.path) : null;
      const out = master
        ? await sharp(master).resize(w, h, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 80 }).toBuffer()
        : await fallbackCover(slug, pub.category, w, h);
      await storage.put(cached, out);
      return out;
    });
  const requested = new URL(req.url).searchParams.get("v");
  // A versioned URL never changes content; the cover URL is replaced once the illustration exists.
  const cache = image && requested === image.version
    ? "public, max-age=31536000, immutable"
    : "public, max-age=3600, stale-while-revalidate=86400";
  return new Response(new Uint8Array(body), {
    headers: { "Content-Type": "image/webp", "Cache-Control": cache, "X-Content-Type-Options": "nosniff" },
  });
}

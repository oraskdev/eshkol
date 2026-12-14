// One-shot image renderer. Runs in its own short-lived process so libvips/glibc memory is
// returned to the OS when it exits; the shared 512 MB container cannot absorb that growth.
// Modes (all output under STORAGE_DIR, JSON on stdout):
//   master <input-file> <channel> <slug>   -> 1600x900 WebP master + every served crop
//   crops  <master-key> <slug> <version> [ratio] -> requested or all crops of an existing master
//   cover  <slug> <category> [ratio] -> requested or all crops of the per-story fallback cover
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createRequire } from "node:module";
const covers = createRequire(import.meta.url)("../../content/news/art/versions.json");

sharp.cache(false);
sharp.concurrency(1);

// Must match IMAGE_RATIOS in src/lib/editorial/images.ts (checked by a test).
export const RATIOS = {
  wide: [1200, 675],
  standard: [1200, 900],
  square: [1200, 1200],
  card: [640, 360],
};
export const COVER_REVISION = "c2";
// Bump with WATERMARK_REVISION in src/lib/editorial/images.ts so cached crops are replaced.
export const WATERMARK_REVISION = "w1";
const CATEGORIES = new Set([
  "elementary", "enrichment", "exams", "holidays", "kindergarten",
  "parents", "secondary", "students", "teachers", "technology",
]);
const SLUG = /^[a-z0-9-]{1,120}$/;
const root = path.resolve(process.env.STORAGE_DIR || "./storage");
function resolveKey(key) {
  if (!/^[a-zA-Z0-9/_.-]+$/.test(key) || key.includes("..")) throw new Error("bad key");
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("bad key");
  return full;
}
// Exit code for a failed write to STORAGE_DIR (ENOSPC, EDQUOT, EROFS, EIO, ...). The caller backs
// off instead of retrying: a full disk does not clear by itself.
export const STORAGE_EXIT = 3;
class StorageWriteError extends Error {
  constructor(cause) {
    super((cause && cause.code) || "write failed");
    this.code = cause && cause.code;
  }
}
// Keys written by this run, removed again if the run fails so no orphan or half-written file stays.
const written = [];
// Atomic: write a temp file next to the target and rename it, so a reader or the storage GC never
// sees a truncated .webp. A temp file left by a crash is named *.tmp-<pid> and is collected later.
async function put(key, data) {
  const full = resolveKey(key);
  const tmp = full + ".tmp-" + process.pid;
  try {
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(tmp, data);
    await rename(tmp, full);
  } catch (e) {
    await rm(tmp, { force: true }).catch(() => {});
    throw new StorageWriteError(e);
  }
  written.push(full);
}
// The KitaAlef lockup on a soft white pill in the bottom-left corner of every served crop.
async function watermark(image, w, h) {
  const lw = Math.round(w * (w < 900 ? 0.24 : 0.18));
  const logo = await sharp(path.join(process.cwd(), "public/icons/lockup.webp")).resize({ width: lw }).png().toBuffer();
  const lh = (await sharp(logo).metadata()).height;
  const pad = Math.round(lh * 0.28), margin = Math.round(w * 0.025);
  const bw = lw + 2 * pad, bh = lh + 2 * pad;
  const pill = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="${bh}"><rect width="${bw}" height="${bh}" rx="${bh / 2}" fill="#fff" fill-opacity="0.85"/></svg>`);
  return sharp(image).composite([
    { input: pill, left: margin, top: h - margin - bh },
    { input: logo, left: margin + pad, top: h - margin - bh + pad },
  ]);
}
function variants(ratio) {
  if (ratio === undefined) return Object.entries(RATIOS);
  if (!Object.hasOwn(RATIOS, ratio)) throw new Error("unknown image ratio");
  return [[ratio, RATIOS[ratio]]];
}

async function crops(master, slug, tag, requested) {
  for (const [ratio, [w, h]] of variants(requested)) {
    const fitted = await sharp(master).resize(w, h, { fit: "cover", position: sharp.strategy.attention }).toBuffer();
    const crop = await (await watermark(fitted, w, h)).webp({ quality: 80 }).toBuffer();
    await put("editorial-crops/" + slug + "/" + ratio + "-" + tag + ".webp", crop);
  }
}
// Section artwork with a slug-derived hue, mirror and crop: unique per story until it is illustrated.
async function cover(slug, category, requested) {
  const custom = Object.hasOwn(covers, slug);
  const revision = custom ? covers[slug] : COVER_REVISION;
  let art;
  if (custom) {
    art = await readFile(path.join(process.cwd(), "content/news/art", slug + ".svg"));
  } else {
    const file = path.join(process.cwd(), "public/editorial", (CATEGORIES.has(category) ? category : "enrichment") + ".webp");
    const hash = createHash("sha256").update(slug).digest();
    let img = sharp(await readFile(file)).modulate({ hue: (hash[0] % 70) - 35, saturation: 0.9 + (hash[1] % 30) / 100 });
    if (hash[2] % 2) img = img.flop();
    const base = await img.resize(1400, 735, { fit: "cover" }).toBuffer();
    const dx = hash[3] % 120, dy = hash[4] % 60;
    art = await sharp(base).extract({ left: dx, top: dy, width: 1280, height: 675 }).toBuffer();
  }
  for (const [ratio, [w, h]] of variants(requested)) {
    const fitted = await sharp(art).resize(w, h, { fit: "cover", position: "centre" }).toBuffer();
    const out = await (await watermark(fitted, w, h)).webp({ quality: 80 }).toBuffer();
    await put("editorial-crops/" + slug + "/" + ratio + "-" + revision + ".webp", out);
  }
}

const [mode, a, b, c, ratio] = process.argv.slice(2);
try {
  if (mode === "master" && a && /^(news|magazine)$/.test(b ?? "") && SLUG.test(c ?? "")) {
    const master = await sharp(await readFile(a)).resize(1600, 900, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
    const version = createHash("sha256").update(master).digest("hex").slice(0, 12);
    const key = "editorial-images/" + b + "/" + c + "-" + version + ".webp";
    await put(key, master);
    await crops(master, c, version + "-" + WATERMARK_REVISION);
    process.stdout.write(JSON.stringify({ path: key, version }));
  } else if (mode === "crops" && a && SLUG.test(b ?? "") && /^[a-f0-9]{12}$/.test(c ?? "")) {
    await crops(await readFile(resolveKey(a)), b, c + "-" + WATERMARK_REVISION, ratio);
    process.stdout.write("{}");
  } else if (mode === "cover" && SLUG.test(a ?? "") && /^[a-z]{1,30}$/.test(b ?? "")) {
    await cover(a, b, c);
    process.stdout.write("{}");
  } else {
    console.error("render-image: bad arguments");
    process.exitCode = 2;
  }
} catch (e) {
  // A failed master render leaves nothing behind; crops/covers are regenerable caches, but a
  // partial set is removed too so the next request renders a complete one.
  for (const full of written) await rm(full, { force: true }).catch(() => {});
  if (e instanceof StorageWriteError) {
    console.error("render-image storage write failed", e.code || "");
    process.stdout.write(JSON.stringify({ storageError: e.code || "write_failed" }));
    process.exitCode = STORAGE_EXIT;
  } else {
    console.error("render-image failed", e instanceof Error ? e.message : "");
    process.exitCode = 1;
  }
}

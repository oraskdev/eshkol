// One-shot image renderer. Runs in its own short-lived process so libvips/glibc memory is
// returned to the OS when it exits; the shared 512 MB container cannot absorb that growth.
// Modes (all output under STORAGE_DIR, JSON on stdout):
//   master <input-file> <channel> <slug>   -> 1600x900 WebP master + every served crop
//   crops  <master-key> <slug> <version>   -> every served crop of an existing master
//   cover  <slug> <category>               -> every served crop of the per-story fallback cover
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

sharp.cache(false);
sharp.concurrency(1);

// Must match IMAGE_RATIOS in src/lib/editorial/images.ts (checked by a test).
export const RATIOS = {
  wide: [1200, 675],
  standard: [1200, 900],
  square: [1200, 1200],
  card: [640, 360],
};
export const COVER_REVISION = "c1";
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
async function put(key, data) {
  const full = resolveKey(key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
}
async function crops(master, slug, tag) {
  for (const [ratio, [w, h]] of Object.entries(RATIOS)) {
    const crop = await sharp(master).resize(w, h, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 80 }).toBuffer();
    await put("editorial-crops/" + slug + "/" + ratio + "-" + tag + ".webp", crop);
  }
}
// Section artwork with a slug-derived hue, mirror and crop: unique per story until it is illustrated.
async function cover(slug, category) {
  const file = path.join(process.cwd(), "public/editorial", (CATEGORIES.has(category) ? category : "enrichment") + ".webp");
  const hash = createHash("sha256").update(slug).digest();
  let img = sharp(await readFile(file)).modulate({ hue: (hash[0] % 70) - 35, saturation: 0.9 + (hash[1] % 30) / 100 });
  if (hash[2] % 2) img = img.flop();
  const base = await img.resize(1400, 735, { fit: "cover" }).toBuffer();
  const dx = hash[3] % 120, dy = hash[4] % 60;
  const art = await sharp(base).extract({ left: dx, top: dy, width: 1280, height: 675 }).toBuffer();
  for (const [ratio, [w, h]] of Object.entries(RATIOS)) {
    const out = await sharp(art).resize(w, h, { fit: "cover", position: "centre" }).webp({ quality: 80 }).toBuffer();
    await put("editorial-crops/" + slug + "/" + ratio + "-" + COVER_REVISION + ".webp", out);
  }
}

const [mode, a, b, c] = process.argv.slice(2);
try {
  if (mode === "master" && a && /^(news|magazine)$/.test(b ?? "") && SLUG.test(c ?? "")) {
    const master = await sharp(await readFile(a)).resize(1600, 900, { fit: "cover" }).webp({ quality: 82 }).toBuffer();
    const version = createHash("sha256").update(master).digest("hex").slice(0, 12);
    const key = "editorial-images/" + b + "/" + c + "-" + version + ".webp";
    await put(key, master);
    await crops(master, c, version);
    process.stdout.write(JSON.stringify({ path: key, version }));
  } else if (mode === "crops" && a && SLUG.test(b ?? "") && /^[a-f0-9]{12}$/.test(c ?? "")) {
    await crops(await readFile(resolveKey(a)), b, c);
    process.stdout.write("{}");
  } else if (mode === "cover" && SLUG.test(a ?? "") && /^[a-z]{1,30}$/.test(b ?? "")) {
    await cover(a, b);
    process.stdout.write("{}");
  } else {
    console.error("render-image: bad arguments");
    process.exitCode = 2;
  }
} catch (e) {
  console.error("render-image failed", e instanceof Error ? e.message : "");
  process.exitCode = 1;
}

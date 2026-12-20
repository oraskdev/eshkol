import art from "../../content/news/art/versions.json";
import type { PrismaClient } from "@prisma/client";
import { lstat, readdir, rmdir, unlink } from "node:fs/promises";
import path from "node:path";
import { diskSpace, storageRoot, illustrationSpace } from "../../src/lib/storage-usage";
const coverVersions: Readonly<Record<string, string>> = art;

/**
 * Storage garbage collector for the persistent disk (STORAGE_DIR).
 *
 * It only ever looks inside two prefixes, both holding derived editorial images:
 *   editorial-images/<news|magazine>/<slug>-<12hex>.webp   paid xAI masters
 *   editorial-crops/<slug>/<ratio>-<tag>.webp             served crops (a regenerable cache)
 * and deletes only:
 *   - masters whose key is not the path the database references for that story
 *   - crops that are not the current set of their story (old master version, old watermark
 *     revision, old cover revision, a cover once the story is illustrated, a cover of a story
 *     that is no longer published)
 *   - stale temp/partial files (*.tmp-*, *.partial*) left by an interrupted write
 * Everything else under the root (.pre-v2-* checkpoint, photos, avatars, branding/intro/hero
 * uploads, lost+found, ...) is never listed, let alone deleted. Names it does not recognise
 * inside the two prefixes are kept and counted. Symlinks are never followed or removed.
 * Files younger than the grace period are kept, so an in-flight render is never raced.
 * When free space is low, current generated category covers can also be evicted within a byte budget.
 */

// Must match render-image.mjs / src/lib/editorial/images.ts / the media route.
export const GC_WATERMARK_REVISION = "w1";
export const GC_COVER_REVISION = "c2";
const RATIOS = new Set(["wide", "standard", "square", "card"]);
const CHANNELS = new Set(["news", "magazine"]);
const SLUG = /^[a-z0-9-]{1,120}$/;
const MASTER = /^([a-z0-9-]{1,120})-([a-f0-9]{12})\.webp$/;
// <ratio>-<12hex>.webp (pre-watermark), <ratio>-<12hex>-w<n>.webp, <ratio>-c<n>.webp
const CROP = /^(wide|standard|square|card)-((?:[a-f0-9]{12}(?:-w\d+)?)|c\d+)\.webp$/;
const TEMP = /\.(tmp-\d+|partial[a-z0-9-]*)$/;
export const GC_PREFIXES = ["editorial-images", "editorial-crops"] as const;

export type GcRefs = {
  /** EditorialImage rows: slug -> referenced master key and version. */
  images: Map<string, { path: string; version: string }>;
  /** Slugs of published stories (their covers are kept until they are illustrated). */
  published: Set<string>;
};
export type GcCandidate = { key: string; bytes: number; kind: "master" | "crop" | "temp" };
export type GcPlan = { scannedMasterBytes: number; scannedCropBytes: number; candidates: GcCandidate[]; scanned: number; kept: number; unknown: number; young: number; masters: number };
export type GcResult = GcPlan & { deleted: number; deletedBytes: number; remaining: number; failed: number; dirsRemoved: number; refused?: string };

async function entries(dir: string) {
  try {
    return await readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

/** Dry run: lists what would be deleted. Reads the disk, writes nothing. */
export async function planStorageGc(root: string, refs: GcRefs, opts: { now?: number; graceMs?: number; coverBytesToReclaim?: number } = {}): Promise<GcPlan> {
  const now = opts.now ?? Date.now();
  const grace = opts.graceMs ?? 2 * 3600000;
  const covers: { key: string; bytes: number; modified: number }[] = [];
  const referenced = new Set([...refs.images.values()].map((i) => i.path));
  const plan: GcPlan = { scannedMasterBytes: 0, scannedCropBytes: 0, candidates: [], scanned: 0, kept: 0, unknown: 0, young: 0, masters: 0 };
  // Only regular files; returns null for symlinks, directories and vanished entries.
  const file = async (full: string) => {
    const st = await lstat(full).catch(() => null);
    return st && st.isFile() ? st : null;
  };
  const consider = async (key: string, kind: GcCandidate["kind"] | null) => {
    plan.scanned++;
    const st = await file(path.join(root, key));
    if (!st) return;
    // Sum recognised files during the existing scan, before deletion. Exclude temp files.
    if (kind !== "temp") {
      if (key.startsWith("editorial-images/")) plan.scannedMasterBytes += st.size;
      else plan.scannedCropBytes += st.size;
    }
    if (kind === null) {
      plan.kept++;
      return;
    }
    if (now - st.mtimeMs < grace) {
      plan.young++;
      return;
    }
    plan.candidates.push({ key, bytes: st.size, kind });
  };

  for (const channel of await entries(path.join(root, "editorial-images"))) {
    if (!channel.isDirectory() || !CHANNELS.has(channel.name)) continue;
    for (const e of await entries(path.join(root, "editorial-images", channel.name))) {
      if (!e.isFile()) continue;
      const key = "editorial-images/" + channel.name + "/" + e.name;
      if (TEMP.test(e.name)) await consider(key, "temp");
      else if (MASTER.test(e.name)) {
        plan.masters++;
        await consider(key, referenced.has(key) ? null : "master");
      } else {
        plan.unknown++;
        plan.scanned++;
      }
    }
  }

  for (const dir of await entries(path.join(root, "editorial-crops"))) {
    if (!dir.isDirectory() || !SLUG.test(dir.name)) continue;
    const slug = dir.name;
    const image = refs.images.get(slug);
    const cover = Object.hasOwn(coverVersions, slug) ? coverVersions[slug] : GC_COVER_REVISION;
    const current = image
      ? image.version + "-" + GC_WATERMARK_REVISION
      : refs.published.has(slug)
        ? cover
        : null;
    for (const e of await entries(path.join(root, "editorial-crops", slug))) {
      if (!e.isFile()) continue;
      const key = "editorial-crops/" + slug + "/" + e.name;
      const m = CROP.exec(e.name);
      if (TEMP.test(e.name)) await consider(key, "temp");
      else if (opts.coverBytesToReclaim && current === cover && m?.[2] === current) {
        const st = await file(path.join(root, key));
        plan.scanned++;
        if (!st) continue;
        plan.scannedCropBytes += st.size;
        plan.kept++;
        if (now - st.mtimeMs >= grace) covers.push({ key, bytes: st.size, modified: st.mtimeMs });
      }
      else if (m && RATIOS.has(m[1])) await consider(key, m[2] === current ? null : "crop");
      else {
        plan.unknown++;
        plan.scanned++;
      }
    }
  }
  let needed = (opts.coverBytesToReclaim ?? 0) - plan.candidates.reduce((bytes, c) => bytes + c.bytes, 0);
  for (const cover of covers.sort((a, b) => a.modified - b.modified)) {
    if (needed <= 0) break;
    plan.candidates.push({ key: cover.key, bytes: cover.bytes, kind: "crop" });
    plan.kept--;
    needed -= cover.bytes;
  }
  // Temp files first (pure waste), then crops (regenerable), masters last.
  const order = { temp: 0, crop: 1, master: 2 };
  plan.candidates.sort((a, b) => order[a.kind] - order[b.kind] || a.key.localeCompare(b.key));
  return plan;
}

function inPrefix(root: string, key: string) {
  const full = path.resolve(root, key);
  return GC_PREFIXES.some((p) => full.startsWith(path.join(root, p) + path.sep)) && !key.includes("..") ? full : null;
}

/** Plans, then deletes at most `maxDeletes` files. `dryRun` only plans. */
export async function runStorageGc(
  root: string,
  refs: GcRefs,
  opts: { now?: number; graceMs?: number; coverBytesToReclaim?: number; maxDeletes?: number; dryRun?: boolean } = {},
): Promise<GcResult> {
  root = path.resolve(root);
  const plan = await planStorageGc(root, refs, opts);
  const result: GcResult = { ...plan, deleted: 0, deletedBytes: 0, remaining: plan.candidates.length, failed: 0, dirsRemoved: 0 };
  // A database that references no image while masters exist on disk looks like the wrong
  // database (or an empty restore): masters are paid for and not regenerable, so stop.
  if (refs.images.size === 0 && plan.masters > 0) return { ...result, refused: "no-image-rows" };
  if (opts.dryRun) return result;
  const max = Math.max(0, opts.maxDeletes ?? 2000);
  const touched = new Set<string>();
  for (const c of plan.candidates.slice(0, max)) {
    const full = inPrefix(root, c.key);
    if (!full) continue;
    // Re-check right before deleting: still a regular file, still old enough.
    const st = await lstat(full).catch(() => null);
    if (!st || !st.isFile()) continue;
    try {
      await unlink(full);
      result.deleted++;
      result.deletedBytes += st.size;
      touched.add(path.dirname(full));
    } catch {
      result.failed++;
    }
  }
  // Drop now-empty per-story crop directories (rmdir refuses non-empty ones).
  for (const dir of touched) {
    if (path.dirname(dir) !== path.join(root, "editorial-crops")) continue;
    if (await rmdir(dir).then(() => true, () => false)) result.dirsRemoved++;
  }
  result.remaining = plan.candidates.length - result.deleted;
  return result;
}

const mb = (n: number) => (n / 1048576).toFixed(1) + " MB";

/** One scheduled run from the writer: references from the database, totals in one log line. */
export async function storageGcCycle(db: PrismaClient, opts: { maxDeletes?: number; dryRun?: boolean } = {}) {
  const [images, published] = await Promise.all([
    db.editorialImage.findMany({ select: { slug: true, path: true, version: true } }),
    db.publication.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } }),
  ]);
  const refs: GcRefs = {
    images: new Map(images.map((i) => [i.slug, { path: i.path, version: i.version }])),
    published: new Set(published.map((p) => p.slug)),
  };
  const root = storageRoot();
  const before = await diskSpace(root);
  const reserve = Math.max(64, Number(process.env.KITA_STORAGE_MIN_FREE_MB) || 64) * 1024 ** 2;
  const coverBytesToReclaim = before.available < reserve ? 2 * reserve - before.available : 0;
  const r = await runStorageGc(root, refs, { coverBytesToReclaim, maxDeletes: opts.maxDeletes ?? Number(process.env.KITA_STORAGE_GC_MAX || 2000), dryRun: opts.dryRun });
  const kinds = { master: 0, crop: 0, temp: 0 };
  for (const c of r.candidates) kinds[c.kind]++;
  const planned = r.candidates.reduce((a, c) => a + c.bytes, 0);
  console.info(
    "Storage GC" + (r.refused ? " refused (" + r.refused + ")" : opts.dryRun ? " dry-run" : ""),
    "planned", r.candidates.length, "files", mb(planned),
    "(masters " + kinds.master + ", crops " + kinds.crop + ", temp " + kinds.temp + ")",
    "deleted", r.deleted, mb(r.deletedBytes),
    "remaining", r.remaining,
    "kept", r.kept, "unrecognised", r.unknown, "recent", r.young,
  );
  // Masters are durable in the database: delete rows no story references any more, after the
  // same grace period. Refused when no image is referenced at all (wrong or empty database).
  const db_ = await gcStoredMasters(db, new Set(images.map((i) => i.path)), {
    dryRun: opts.dryRun,
    maxDeletes: opts.maxDeletes ?? Number(process.env.KITA_STORAGE_GC_MAX || 2000),
  });
  console.info(
    "Storage GC database" + (db_.refused ? " refused (" + db_.refused + ")" : opts.dryRun ? " dry-run" : ""),
    "masters", db_.masters, "unreferenced", db_.candidates, "deleted", db_.deleted, mb(db_.deletedBytes),
  );
  const after = await diskSpace(root);
  const [database] = await db.$queryRaw<{ bytes: bigint }[]>`SELECT pg_database_size(current_database()) AS bytes`;
  const [stored] = await db.$queryRaw<{ files: bigint; bytes: bigint | null }[]>`SELECT count(*) AS files, sum(size) AS bytes FROM stored_file`;
  console.info("Storage capacity bytes", JSON.stringify({
    diskAvailable: after.available, diskTotal: after.total, databaseUsed: String(database.bytes),
    storedFiles: String(stored.files), storedBytes: String(stored.bytes ?? 0),
    illustrationSpace: illustrationSpace(after.available),
    scannedMasterBytes: r.scannedMasterBytes, scannedCropBytes: r.scannedCropBytes,
  }));
  return r;
}

export type StoredGcResult = { masters: number; candidates: number; deleted: number; deletedBytes: number; refused?: string };

/** Deletes database masters that no EditorialImage row references, older than the grace period. */
export async function gcStoredMasters(
  db: Pick<PrismaClient, "storedFile">,
  referenced: Set<string>,
  opts: { now?: number; graceMs?: number; maxDeletes?: number; dryRun?: boolean } = {},
): Promise<StoredGcResult> {
  const cutoff = new Date((opts.now ?? Date.now()) - (opts.graceMs ?? 2 * 3600000));
  const rows = await db.storedFile.findMany({
    where: { key: { startsWith: "editorial-images/" } },
    select: { key: true, size: true, updatedAt: true },
  });
  const result: StoredGcResult = { masters: rows.length, candidates: 0, deleted: 0, deletedBytes: 0 };
  if (referenced.size === 0 && rows.length > 0) return { ...result, refused: "no-image-rows" };
  const victims = rows.filter((r) => !referenced.has(r.key) && r.updatedAt < cutoff && MASTER.test(r.key.split("/").pop() ?? ""));
  result.candidates = victims.length;
  if (opts.dryRun) return result;
  for (const v of victims.slice(0, Math.max(0, opts.maxDeletes ?? 2000))) {
    const { count } = await db.storedFile.deleteMany({ where: { key: v.key, updatedAt: { lt: cutoff } } });
    if (count) {
      result.deleted++;
      result.deletedBytes += v.size;
    }
  }
  return result;
}

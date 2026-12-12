import { lstat, mkdir, readdir, statfs } from "node:fs/promises";
import path from "node:path";

/**
 * Disk usage of the persistent STORAGE_DIR volume. Pure Node (no Prisma, no Next imports) so the
 * writer process and the admin page share it. Nothing here writes or deletes.
 */
export function storageRoot(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR || "./storage");
}

export type DiskSpace = { total: number; free: number; available: number; used: number };

/** One statfs call on the volume that holds `root`. Cheap: no directory walk. */
export async function diskSpace(root = storageRoot()): Promise<DiskSpace> {
  await mkdir(root, { recursive: true });
  const s = await statfs(root);
  const total = Number(s.blocks) * Number(s.bsize);
  const free = Number(s.bfree) * Number(s.bsize);
  const available = Number(s.bavail) * Number(s.bsize);
  return { total, free, available, used: total - free };
}

export type DirUsage = { name: string; bytes: number; files: number; truncated: boolean };
export type StorageUsage = DiskSpace & { root: string; dirs: DirUsage[]; looseBytes: number; at: Date; error?: string };

/**
 * Size of one top-level entry: an iterative walk using lstat only (symlinks are counted as
 * links and never followed). Stops counting after `budget` entries so a huge tree cannot stall.
 */
async function walk(dir: string, budget: { left: number }): Promise<{ bytes: number; files: number; truncated: boolean }> {
  let bytes = 0, files = 0;
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop()!;
    let entries;
    try {
      entries = await readdir(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (budget.left-- <= 0) return { bytes, files, truncated: true };
      const full = path.join(current, e.name);
      if (e.isDirectory()) {
        stack.push(full);
        continue;
      }
      try {
        const st = await lstat(full);
        bytes += st.size;
        files++;
      } catch {
        // Removed while walking.
      }
    }
  }
  return { bytes, files, truncated: false };
}

/** statfs plus the size of every top-level directory under the storage root. */
export async function measureStorage(root = storageRoot(), maxEntries = 250_000): Promise<StorageUsage> {
  const space = await diskSpace(root);
  const budget = { left: maxEntries };
  const dirs: DirUsage[] = [];
  let looseBytes = 0;
  for (const e of await readdir(root, { withFileTypes: true })) {
    const full = path.join(root, e.name);
    if (e.isDirectory()) dirs.push({ name: e.name, ...(await walk(full, budget)) });
    else looseBytes += (await lstat(full).catch(() => null))?.size ?? 0;
  }
  dirs.sort((a, b) => b.bytes - a.bytes);
  return { ...space, root, dirs, looseBytes, at: new Date() };
}

// Cached per process: the admin page must not walk the disk on every render.
const TTL_MS = 10 * 60_000;
let cached: { at: number; value: Promise<StorageUsage> } | null = null;

export function cachedStorageUsage(now = Date.now()): Promise<StorageUsage> {
  if (!cached || now - cached.at > TTL_MS) {
    const value = measureStorage().catch(
      (e): StorageUsage => ({
        root: storageRoot(),
        total: 0,
        free: 0,
        available: 0,
        used: 0,
        dirs: [],
        looseBytes: 0,
        at: new Date(),
        error: (e as NodeJS.ErrnoException)?.code ?? "unavailable",
      }),
    );
    cached = { at: now, value };
  }
  return cached.value;
}

// Shared with the illustration preflight. This is a disk threshold, independent of billing.
export const minFreeBytes = () => Math.max(1, Number(process.env.KITA_STORAGE_MIN_FREE_MB || 64)) * 1024 * 1024;

export function illustrationSpace(available: number, reserve = minFreeBytes()) {
  if (!Number.isFinite(reserve) || !Number.isFinite(available)) return null;
  const margin = available - reserve;
  return { reserve, margin, below: margin < 0 };
}

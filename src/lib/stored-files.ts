import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";

/**
 * Durable files live in Postgres (StoredFile). The local STORAGE_DIR is only a per-instance
 * cache, so the web service needs no persistent disk and Render can deploy without downtime.
 * Shared by the web app (src/lib/storage.ts) and the editorial processes (scripts/editorial).
 *
 * Editorial crops are regenerable from their master and are never stored in the database.
 */
export const CACHE_PREFIXES = ["editorial-crops/"] as const;
export const isCacheKey = (key: string) => CACHE_PREFIXES.some((p) => key.startsWith(p));

export function storageRoot(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR || "./storage");
}

export function resolveKey(key: string, root = storageRoot()): string {
  if (!/^[a-zA-Z0-9/_.-]+$/.test(key) || key.includes("..") || key.startsWith("/")) throw new Error("Invalid storage key");
  const full = path.resolve(/*turbopackIgnore: true*/ root, key);
  if (!full.startsWith(root + path.sep)) throw new Error("Invalid storage key");
  return full;
}

export const sha256 = (data: Buffer) => createHash("sha256").update(data).digest("hex");

type Db = Pick<PrismaClient, "storedFile">;

/** Atomic local write (temp file + rename) so a reader never sees a truncated file. */
export async function writeLocal(key: string, data: Buffer, root = storageRoot()) {
  const full = resolveKey(key, root);
  const tmp = full + ".tmp-" + process.pid + "-" + Math.random().toString(36).slice(2, 8);
  await mkdir(path.dirname(full), { recursive: true });
  try {
    await writeFile(/*turbopackIgnore: true*/ tmp, data);
    await rename(tmp, full);
  } catch (e) {
    await rm(tmp, { force: true }).catch(() => {});
    throw e;
  }
}

export async function readLocal(key: string, root = storageRoot()) {
  try {
    return await readFile(/*turbopackIgnore: true*/ resolveKey(key, root));
  } catch {
    return null;
  }
}

/** Saves a durable file to the database. Throws if the database write fails. */
export async function saveStoredFile(db: Db, key: string, data: Buffer) {
  resolveKey(key);
  const row = { data: new Uint8Array(data), size: data.length, sha256: sha256(data) };
  await db.storedFile.upsert({ where: { key }, create: { key, ...row }, update: row });
}

export async function loadStoredFile(db: Db, key: string) {
  const row = await db.storedFile.findUnique({ where: { key }, select: { data: true } });
  return row ? Buffer.from(row.data) : null;
}

/**
 * Read-through: local cache first, then the database (and the copy is cached locally).
 * Cache-only keys are never looked up in the database.
 */
export async function getFile(db: Db, key: string, root = storageRoot()) {
  // As before the move to the database: an invalid key reads as missing (and never reaches the database).
  try {
    resolveKey(key, root);
  } catch {
    return null;
  }
  const local = await readLocal(key, root);
  if (local || isCacheKey(key)) return local;
  const stored = await loadStoredFile(db, key);
  if (stored) await writeLocal(key, stored, root).catch(() => {});
  return stored;
}

/** Durable keys are written to the database first (so a failed save never looks saved), then cached. */
export async function putFile(db: Db, key: string, data: Buffer, root = storageRoot()) {
  if (!isCacheKey(key)) await saveStoredFile(db, key, data);
  await writeLocal(key, data, root).catch((e) => {
    if (isCacheKey(key)) throw e;
  });
}

export async function removeFile(db: Db, key: string, root = storageRoot()) {
  resolveKey(key, root);
  if (!isCacheKey(key)) await db.storedFile.deleteMany({ where: { key } });
  await rm(resolveKey(key, root), { force: true });
}

/** Removes a key and everything under it ("photos/<childId>" removes "photos/<childId>/..."). */
export async function removePrefix(db: Db, prefix: string, root = storageRoot()) {
  const clean = prefix.replace(/\/+$/, "");
  resolveKey(clean, root);
  await db.storedFile.deleteMany({ where: { OR: [{ key: clean }, { key: { startsWith: clean + "/" } }] } });
  await rm(resolveKey(clean, root), { recursive: true, force: true });
}

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Storage service. Everything goes through this interface so the local-disk
 * driver can be swapped for S3/R2 later without touching callers.
 *
 * Files are NEVER placed under /public — they are only reachable through the
 * authenticated /api/files routes.
 */
export interface StorageDriver {
  put(key: string, data: Buffer): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  remove(key: string): Promise<void>;
  removePrefix(prefix: string): Promise<void>;
}

function root(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.STORAGE_DIR || "./storage");
}

function resolveKey(key: string): string {
  if (!/^[a-zA-Z0-9/_.-]+$/.test(key) || key.includes("..")) throw new Error("Invalid storage key");
  const full = path.resolve(/*turbopackIgnore: true*/ root(), key);
  if (!full.startsWith(root() + path.sep)) throw new Error("Invalid storage key");
  return full;
}

const diskDriver: StorageDriver = {
  async put(key, data) {
    const full = resolveKey(key);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(/*turbopackIgnore: true*/ full, data);
  },
  async get(key) {
    try {
      return await readFile(/*turbopackIgnore: true*/ resolveKey(key));
    } catch {
      return null;
    }
  },
  async remove(key) {
    await rm(resolveKey(key), { force: true });
  },
  async removePrefix(prefix) {
    await rm(resolveKey(prefix), { recursive: true, force: true });
  },
};

export const storage: StorageDriver = diskDriver;

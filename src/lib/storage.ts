import { prisma } from "@/lib/db";
import { getFile, putFile, removeFile, removePrefix } from "@/lib/stored-files";

/**
 * Storage service. Everything goes through this interface: durable files are kept in
 * Postgres and cached on the local filesystem, so no persistent disk is needed.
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

const driver: StorageDriver = {
  put: (key, data) => putFile(prisma, key, data),
  get: (key) => getFile(prisma, key),
  remove: (key) => removeFile(prisma, key),
  removePrefix: (prefix) => removePrefix(prisma, prefix),
};

/** Postgres is the durable store; the local STORAGE_DIR is a per-instance cache (see stored-files.ts). */
export const storage: StorageDriver = driver;

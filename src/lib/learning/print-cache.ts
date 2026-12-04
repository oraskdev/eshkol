import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const printDirectory = path.join(process.cwd(), ".next", "learning-print");

export async function builtPrint(key: string, extension: "webp" | "pdf") {
  if (process.env.NODE_ENV !== "production" || !/^(ws-|color-)[a-z0-9-]{1,145}$/.test(key)) return null;
  try {
    return await readFile(path.join(printDirectory, key + "." + extension));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

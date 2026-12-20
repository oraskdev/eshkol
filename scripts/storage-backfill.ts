// One-shot copy of every durable file on STORAGE_DIR into Postgres (StoredFile), so the
// persistent disk can be removed and Render can deploy without downtime.
//
// Idempotent and safe to run on every start: a file whose content hash already matches its
// database row is skipped; nothing on the disk is ever modified or deleted. Regenerable crops,
// temp/partial files, lost+found and symlinks are not copied. One file is in memory at a time.
// Logs counts and bytes only (never keys of classroom files, which name children's records).
import { PrismaClient } from "@prisma/client";
import { lstat, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { isCacheKey, resolveKey, saveStoredFile, sha256, storageRoot } from "../src/lib/stored-files";

const SKIP_DIRS = new Set(["lost+found"]);
const TEMP = /\.(tmp-[0-9a-z-]+|partial[a-z0-9-]*)$|\.partial-/;

export type BackfillResult = {
  eligible: number;
  copied: number;
  present: number;
  skipped: number;
  failed: number;
  bytes: number;
  copiedBytes: number;
};

async function* files(root: string, dir = ""): AsyncGenerator<string> {
  let entries;
  try {
    entries = await readdir(path.join(root, dir), { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const rel = dir ? dir + "/" + e.name : e.name;
    if (e.isDirectory()) {
      if (!dir && SKIP_DIRS.has(e.name)) continue;
      // Crops are a regenerable cache and are never stored in the database.
      if (isCacheKey(rel + "/")) continue;
      if (TEMP.test(e.name)) continue;
      yield* files(root, rel);
    } else if (e.isFile()) yield rel;
  }
}

export async function backfillStorage(
  db: Pick<PrismaClient, "storedFile">,
  root = storageRoot(),
  log: (msg: string) => void = () => {},
): Promise<BackfillResult> {
  const r: BackfillResult = { eligible: 0, copied: 0, present: 0, skipped: 0, failed: 0, bytes: 0, copiedBytes: 0 };
  for await (const key of files(root)) {
    if (isCacheKey(key) || TEMP.test(key)) {
      r.skipped++;
      continue;
    }
    let full: string;
    try {
      full = resolveKey(key, root);
    } catch {
      r.skipped++;
      continue;
    }
    const st = await lstat(full).catch(() => null);
    if (!st || !st.isFile()) continue;
    r.eligible++;
    r.bytes += st.size;
    try {
      const data = await readFile(full);
      const hash = sha256(data);
      const row = await db.storedFile.findUnique({ where: { key }, select: { sha256: true } });
      if (row?.sha256 === hash) r.present++;
      else {
        await saveStoredFile(db, key, data);
        r.copied++;
        r.copiedBytes += data.length;
      }
    } catch {
      r.failed++;
    }
    if (r.eligible % 250 === 0) log("Storage backfill progress " + JSON.stringify(r));
  }
  return r;
}

if (process.argv[1] && /storage-backfill\.ts$/.test(process.argv[1])) {
  const db = new PrismaClient();
  backfillStorage(db, storageRoot(), (m) => console.info(m))
    .then((r) => {
      const verified = r.failed === 0 && r.copied + r.present === r.eligible;
      console.info("Storage backfill " + (verified ? "verified" : "incomplete") + " " + JSON.stringify(r));
      if (!verified) process.exitCode = 1;
    })
    .catch((e) => {
      console.error("Storage backfill failed", e instanceof Error ? e.name : "error");
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}

// Snapshot is private, encrypted, and taken before the first national release on this disk.
// Restore only into an empty, schema-matched database and an empty asset directory.
import pg from "pg";
import QueryStream from "pg-query-stream";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import {
  access,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { createGzip, createGunzip } from "node:zlib";
import { createInterface } from "node:readline";
import { once } from "node:events";
const storage = resolve(process.env.STORAGE_DIR || "./storage"),
  name = ".pre-v2-20261203";
const restore = process.argv[2] === "restore",
  snapshot = restore ? resolve(process.argv[3]) : join(storage, name);
const tmp = snapshot + ".partial-" + randomBytes(5).toString("hex");
const secret = process.env.SESSION_SECRET;
const quote = (t) => '"' + t.replaceAll('"', '""') + '"';
async function encrypt(input, file) {
  const salt = randomBytes(16),
    iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", scryptSync(secret, salt, 32), iv);
  await pipeline(
    input,
    createGzip(),
    cipher,
    createWriteStream(join(tmp, file), { mode: 0o600, flags: "wx" }),
  );
  return {
    salt: salt.toString("hex"),
    iv: iv.toString("hex"),
    tag: cipher.getAuthTag().toString("hex"),
  };
}
function decrypt(file, keys) {
  const c = createDecipheriv(
    "aes-256-gcm",
    scryptSync(secret, Buffer.from(keys.salt, "hex"), 32),
    Buffer.from(keys.iv, "hex"),
  );
  c.setAuthTag(Buffer.from(keys.tag, "hex"));
  const plain = createGunzip(),
    done = pipeline(createReadStream(join(snapshot, file)), c, plain);
  done.catch(() => {});
  return { plain, done };
}
async function main() {
  if (!secret || secret.length < 16)
    throw new Error("Session key required for encrypted checkpoint");
  await mkdir(storage, { recursive: true });
  if (!restore) {
    try {
      await access(join(snapshot, "manifest.json"));
      console.log("Release checkpoint present");
      return;
    } catch {}
  }
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    // Without a persistent disk the checkpoint lives in the database (copied there by
    // scripts/storage-backfill.ts). It is taken once, before the first national release; never again.
    if (!restore) {
      const archived = await client.query(
        "SELECT to_regclass('public.stored_file') IS NOT NULL AND EXISTS (SELECT 1 FROM stored_file WHERE key = $1) AS ok",
        [name + "/manifest.json"],
      ).catch(() => ({ rows: [{ ok: false }] }));
      if (archived.rows[0]?.ok) {
        console.log("Release checkpoint archived");
        return;
      }
    }
    if (restore) {
      const directory = await readdir(storage);
      if (directory.length)
        throw new Error("Asset restore destination must be empty");
      const manifest = JSON.parse(
        await readFile(join(snapshot, "manifest.json"), "utf8"),
      );
      await client.query("BEGIN");
      const history = (
        await client.query(
          'SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name',
        )
      ).rows.map((r) => r.migration_name);
      if (history.join() !== manifest.migrations.join())
        throw new Error(
          "Destination migration history differs from checkpoint",
        );
      const keysInSchema = (
        await client.query(
          "SELECT cl.relname AS tbl,c.conname AS fk,c.condeferrable AS def,c.condeferred AS init FROM pg_constraint c JOIN pg_class cl ON cl.oid=c.conrelid WHERE c.contype='f' AND c.connamespace='public'::regnamespace",
        )
      ).rows;
      for (const k of keysInSchema)
        await client.query(
          "ALTER TABLE " +
            quote(k.tbl) +
            " ALTER CONSTRAINT " +
            quote(k.fk) +
            " DEFERRABLE INITIALLY DEFERRED",
        );
      for (const { table, file, keys, count } of manifest.tables) {
        if (!/^[a-zA-Z_][a-zA-Z_0-9]*$/.test(table))
          throw new Error("Invalid table identifier");
        const dst = quote(table);
        if ((await client.query("SELECT 1 FROM " + dst + " LIMIT 1")).rowCount)
          throw new Error("Database restore destination must be empty");
        const { plain, done } = decrypt(file, keys);
        let inserted = 0;
        for await (const row of createInterface({ input: plain })) {
          await client.query(
            "INSERT INTO " +
              dst +
              " SELECT * FROM json_populate_record(NULL::" +
              dst +
              ",$1::json)",
            [row],
          );
          inserted++;
        }
        await done;
        if (inserted !== count) throw new Error("Row-count mismatch");
      }
      await client.query("SET CONSTRAINTS ALL IMMEDIATE");
      for (const k of keysInSchema)
        await client.query(
          "ALTER TABLE " +
            quote(k.tbl) +
            " ALTER CONSTRAINT " +
            quote(k.fk) +
            (k.def
              ? k.init
                ? " DEFERRABLE INITIALLY DEFERRED"
                : " DEFERRABLE INITIALLY IMMEDIATE"
              : " NOT DEFERRABLE"),
        );
      const { plain, done } = decrypt("assets.bin", manifest.assets);
      const tar = spawn("tar", ["-xf", "-", "-C", storage], {
        stdio: ["pipe", "ignore", "inherit"],
      });
      const ended = once(tar, "exit");
      await Promise.all([pipeline(plain, tar.stdin), done]);
      if ((await ended)[0] !== 0) throw new Error("Asset restore failed");
      await client.query("COMMIT");
      console.log("Restored checkpoint into the empty destination");
      return;
    }
    if (
      !(
        await client.query(
          "SELECT to_regclass('public.\"_prisma_migrations\"') AS existing",
        )
      ).rows[0].existing
    ) {
      console.log("Fresh database; no previous release to snapshot");
      return;
    }
    await mkdir(tmp, { mode: 0o700 });
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const migrations = (
      await client.query(
        'SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY migration_name',
      )
    ).rows.map((r) => r.migration_name);
    const tables = (
      await client.query(
        "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename <> '_prisma_migrations' ORDER BY tablename",
      )
    ).rows.map((r) => r.tablename);
    const manifest = {
      migrations,
      tables: [],
      assets: null,
      at: new Date().toISOString(),
    };
    for (const table of tables) {
      const file = table + ".bin";
      let count = 0;
      const rows = client.query(
        new QueryStream(
          "SELECT row_to_json(t)::text AS value FROM " + quote(table) + " t",
        ),
      );
      const data = Readable.from(
        (async function* () {
          for await (const r of rows) {
            yield r.value + "\n";
            count++;
          }
        })(),
      );
      const keys = await encrypt(data, file);
      manifest.tables.push({ table, file, count, keys });
    }
    await client.query("COMMIT");
    const tar = spawn(
      "tar",
      [
        "--exclude=./.pre-national-*",
        "--exclude=./.pre-v2-*",
        "--exclude=./lost+found",
        "-cf",
        "-",
        "-C",
        storage,
        ".",
      ],
      { stdio: ["ignore", "pipe", "inherit"] },
    );
    const ended = once(tar, "exit");
    manifest.assets = await encrypt(tar.stdout, "assets.bin");
    if ((await ended)[0] !== 0) throw new Error("Asset checkpoint failed");
    await writeFile(join(tmp, "manifest.json"), JSON.stringify(manifest), {
      mode: 0o600,
    });
    await rename(tmp, snapshot);
    console.log(
      "Encrypted release checkpoint ready",
      manifest.tables.length,
      "tables and private assets",
    );
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    if (!restore) await rm(tmp, { force: true, recursive: true });
    throw e;
  } finally {
    await client.end();
  }
}
main().catch((e) => {
  console.error("Release checkpoint:", e.message);
  process.exitCode = 1;
});

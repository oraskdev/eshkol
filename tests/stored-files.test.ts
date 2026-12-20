import { afterAll, beforeEach, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { getFile, putFile, removeFile, removePrefix, sha256 } from "../src/lib/stored-files";
import { backfillStorage } from "../scripts/storage-backfill";
import { gcStoredMasters } from "../scripts/editorial/storage-gc";

const db = new PrismaClient();
let root: string;
beforeEach(async () => {
  await db.storedFile.deleteMany();
  root = await mkdtemp(path.join(os.tmpdir(), "kita-stored-"));
});
afterAll(async () => {
  await db.storedFile.deleteMany();
  await db.$disconnect();
});

it("keeps durable files in the database and only caches them locally", async () => {
  const photo = Buffer.from("child photo bytes");
  await putFile(db, "photos/c1/p1.webp", photo, root);
  const row = await db.storedFile.findUniqueOrThrow({ where: { key: "photos/c1/p1.webp" } });
  expect(row.size).toBe(photo.length);
  expect(row.sha256).toBe(sha256(photo));
  // A fresh instance (empty local cache) reads it from the database and caches it.
  const fresh = await mkdtemp(path.join(os.tmpdir(), "kita-fresh-"));
  expect(await getFile(db, "photos/c1/p1.webp", fresh)).toEqual(photo);
  expect(await readFile(path.join(fresh, "photos/c1/p1.webp"))).toEqual(photo);
  expect(await getFile(db, "photos/c1/missing.webp", fresh)).toBeNull();
});

it("never stores regenerable crops in the database", async () => {
  await putFile(db, "editorial-crops/story/wide-c2.webp", Buffer.from("crop"), root);
  expect(await db.storedFile.count()).toBe(0);
  expect(await getFile(db, "editorial-crops/story/wide-c2.webp", root)).toEqual(Buffer.from("crop"));
  const fresh = await mkdtemp(path.join(os.tmpdir(), "kita-fresh-"));
  expect(await getFile(db, "editorial-crops/story/wide-c2.webp", fresh)).toBeNull();
});

it("removes a file and a whole child folder from both the database and the cache", async () => {
  await putFile(db, "photos/c2/a.webp", Buffer.from("a"), root);
  await putFile(db, "photos/c2/b.webp", Buffer.from("b"), root);
  await putFile(db, "photos/c20/keep.webp", Buffer.from("k"), root);
  await removeFile(db, "photos/c2/a.webp", root);
  expect(await getFile(db, "photos/c2/a.webp", root)).toBeNull();
  await removePrefix(db, "photos/c2", root);
  expect(await db.storedFile.findMany({ select: { key: true } })).toEqual([{ key: "photos/c20/keep.webp" }]);
  expect(await getFile(db, "photos/c2/b.webp", root)).toBeNull();
});

it("rejects keys that escape the storage folder", async () => {
  await expect(putFile(db, "../etc/passwd", Buffer.from("x"), root)).rejects.toThrow("Invalid storage key");
  // Reads keep the old driver's behaviour: an invalid key is simply not found.
  expect(await getFile(db, "photos/../../x", root)).toBeNull();
  await expect(removeFile(db, "../x", root)).rejects.toThrow("Invalid storage key");
});

it("copies every durable file on the disk into the database once, verified by hash", async () => {
  const files: Record<string, string> = {
    "photos/c1/p1.webp": "photo",
    "avatars/c1/a1.webp": "avatar",
    "branding/hero.webp": "hero",
    "editorial-images/news/story-0123456789ab.webp": "master",
    ".pre-v2-20261203/manifest.json": "{}",
    ".pre-v2-20261203/assets.bin": "encrypted",
    "editorial-crops/story/wide-0123456789ab-w1.webp": "crop",
    "photos/c1/p2.webp.tmp-123": "half-written",
    "lost+found/x": "fs",
  };
  for (const [key, body] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, key)), { recursive: true });
    await writeFile(path.join(root, key), body);
  }
  await mkdir(path.join(root, ".pre-v2-20261203.partial-ab12"), { recursive: true });
  await writeFile(path.join(root, ".pre-v2-20261203.partial-ab12/x.bin"), "partial");
  await symlink(path.join(root, "photos/c1/p1.webp"), path.join(root, "photos/link.webp"));

  const first = await backfillStorage(db, root);
  expect(first).toMatchObject({ eligible: 6, copied: 6, present: 0, failed: 0 });
  const keys = (await db.storedFile.findMany({ select: { key: true }, orderBy: { key: "asc" } })).map((r) => r.key);
  expect(keys).toEqual([
    ".pre-v2-20261203/assets.bin",
    ".pre-v2-20261203/manifest.json",
    "avatars/c1/a1.webp",
    "branding/hero.webp",
    "editorial-images/news/story-0123456789ab.webp",
    "photos/c1/p1.webp",
  ]);
  expect(Buffer.from((await db.storedFile.findUniqueOrThrow({ where: { key: "photos/c1/p1.webp" } })).data).toString()).toBe("photo");

  // Second run: nothing to copy. A changed file on disk is copied again.
  await writeFile(path.join(root, "branding/hero.webp"), "new hero");
  const second = await backfillStorage(db, root);
  expect(second).toMatchObject({ eligible: 6, copied: 1, present: 5, failed: 0 });
  // The disk itself is never modified.
  expect(await readFile(path.join(root, "photos/c1/p2.webp.tmp-123"), "utf8")).toBe("half-written");
});

it("deletes only unreferenced, old illustration masters from the database", async () => {
  const now = Date.now();
  const save = (key: string) => putFile(db, key, Buffer.from(key), root);
  await save("editorial-images/news/kept-0123456789ab.webp");
  await save("editorial-images/news/old-0123456789ab.webp");
  await save("editorial-images/news/young-0123456789ab.webp");
  await save("photos/c1/p1.webp");
  await db.storedFile.updateMany({
    where: { key: { in: ["editorial-images/news/kept-0123456789ab.webp", "editorial-images/news/old-0123456789ab.webp", "photos/c1/p1.webp"] } },
    data: { updatedAt: new Date(now - 5 * 3600000) },
  });
  const referenced = new Set(["editorial-images/news/kept-0123456789ab.webp"]);
  expect(await gcStoredMasters(db, new Set(), { now })).toMatchObject({ refused: "no-image-rows", deleted: 0 });
  expect(await gcStoredMasters(db, referenced, { now, dryRun: true })).toMatchObject({ candidates: 1, deleted: 0 });
  expect(await gcStoredMasters(db, referenced, { now })).toMatchObject({ masters: 3, candidates: 1, deleted: 1 });
  const left = (await db.storedFile.findMany({ select: { key: true }, orderBy: { key: "asc" } })).map((r) => r.key);
  expect(left).toEqual([
    "editorial-images/news/kept-0123456789ab.webp",
    "editorial-images/news/young-0123456789ab.webp",
    "photos/c1/p1.webp",
  ]);
});

it("does not take a new release snapshot when the checkpoint is archived in the database", async () => {
  await putFile(db, ".pre-v2-20261203/manifest.json", Buffer.from("{}"), root);
  const empty = await mkdtemp(path.join(os.tmpdir(), "kita-nodisk-"));
  const out = execFileSync(process.execPath, ["scripts/release-backup.mjs"], {
    env: { PATH: process.env.PATH, DATABASE_URL: process.env.DATABASE_URL, SESSION_SECRET: process.env.SESSION_SECRET, STORAGE_DIR: empty } as unknown as NodeJS.ProcessEnv,
    encoding: "utf8",
  });
  expect(out).toContain("Release checkpoint archived");
  await rm(empty, { recursive: true, force: true });
});

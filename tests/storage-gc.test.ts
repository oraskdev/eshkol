import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { planStorageGc, runStorageGc, type GcRefs } from "../scripts/editorial/storage-gc";
import { measureStorage, illustrationSpace } from "../src/lib/storage-usage";

let root: string;
const OLD = Date.now() - 3 * 86400000;
function put(key: string, bytes = 100, mtime = OLD) {
  const full = path.join(root, key);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, Buffer.alloc(bytes, 1));
  utimesSync(full, mtime / 1000, mtime / 1000);
}
const ratios = ["wide", "standard", "square", "card"];
const refs = (): GcRefs => ({
  images: new Map([
    ["illustrated", { path: "editorial-images/magazine/illustrated-aaaaaaaaaaaa.webp", version: "aaaaaaaaaaaa" }],
    ["fresh-news", { path: "editorial-images/news/fresh-news-cccccccccccc.webp", version: "cccccccccccc" }],
  ]),
  published: new Set(["illustrated", "fresh-news", "cover-only"]),
});

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "kita-gc-"));
  // Current, referenced files: must survive.
  put("editorial-images/magazine/illustrated-aaaaaaaaaaaa.webp", 1000);
  put("editorial-images/news/fresh-news-cccccccccccc.webp", 1000);
  for (const r of ratios) {
    put(`editorial-crops/illustrated/${r}-aaaaaaaaaaaa-w1.webp`);
    put(`editorial-crops/cover-only/${r}-c2.webp`);
  }
  // Garbage.
  put("editorial-images/magazine/illustrated-bbbbbbbbbbbb.webp", 1000); // old version
  put("editorial-images/magazine/fair-graph-baseline-0285971773f9.webp", 0); // failed attempt, no row
  put("editorial-images/magazine/illustrated-dddddddddddd.webp.tmp-4242", 50); // interrupted write
  for (const r of ratios) {
    put(`editorial-crops/illustrated/${r}-bbbbbbbbbbbb-w1.webp`); // old version
    put(`editorial-crops/illustrated/${r}-aaaaaaaaaaaa.webp`); // pre-watermark
    put(`editorial-crops/illustrated/${r}-c2.webp`); // cover superseded by the illustration
    put(`editorial-crops/cover-only/${r}-c1.webp`); // old cover revision
    put(`editorial-crops/unpublished-story/${r}-c2.webp`); // story no longer published
  }
  // Outside the two prefixes, or not recognised: never touched.
  put(".pre-v2-20261203/manifest.json");
  put(".pre-v2-20261203/assets.bin", 5000);
  put("photos/child-1/p.webp");
  put("avatars/child-1/a.webp");
  put("branding/hero-seed.webp");
  put("branding/intro-seed.mp4");
  put("editorial-images/magazine/README.txt");
  put("editorial-crops/illustrated/notes.json");
  put("editorial-images/other-channel/x-eeeeeeeeeeee.webp");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const survivors = [
  ".pre-v2-20261203/manifest.json",
  ".pre-v2-20261203/assets.bin",
  "photos/child-1/p.webp",
  "avatars/child-1/a.webp",
  "branding/hero-seed.webp",
  "branding/intro-seed.mp4",
  "editorial-images/magazine/README.txt",
  "editorial-crops/illustrated/notes.json",
  "editorial-images/other-channel/x-eeeeeeeeeeee.webp",
  "editorial-images/magazine/illustrated-aaaaaaaaaaaa.webp",
  "editorial-images/news/fresh-news-cccccccccccc.webp",
  ...ratios.map((r) => `editorial-crops/illustrated/${r}-aaaaaaaaaaaa-w1.webp`),
  ...ratios.map((r) => `editorial-crops/cover-only/${r}-c2.webp`),
];

it("plans only derived, unreferenced files and deletes nothing in a dry run", async () => {
  const plan = await planStorageGc(root, refs());
  const keys = plan.candidates.map((c) => c.key);
  expect(keys).toHaveLength(3 + 5 * 4);
  expect(keys[0]).toBe("editorial-images/magazine/illustrated-dddddddddddd.webp.tmp-4242"); // temp first
  expect(keys.slice(-2)).toEqual([
    "editorial-images/magazine/fair-graph-baseline-0285971773f9.webp",
    "editorial-images/magazine/illustrated-bbbbbbbbbbbb.webp",
  ]); // masters last
  for (const s of survivors) expect(keys).not.toContain(s);
  expect(plan.unknown).toBe(2);
  const dry = await runStorageGc(root, refs(), { dryRun: true });
  expect(dry.deleted).toBe(0);
  for (const c of plan.candidates) expect(existsSync(path.join(root, c.key))).toBe(true);
});

it("deletes the garbage, keeps every current or foreign file, and is idempotent", async () => {
  const r = await runStorageGc(root, refs());
  expect(r.deleted).toBe(23);
  expect(r.deletedBytes).toBe(1000 + 0 + 50 + 20 * 100);
  expect(r.remaining).toBe(0);
  for (const s of survivors) expect(existsSync(path.join(root, s)), s).toBe(true);
  expect(existsSync(path.join(root, "editorial-crops/unpublished-story"))).toBe(false); // empty dir removed
  expect(readdirSync(path.join(root, "editorial-crops/cover-only")).sort()).toEqual(ratios.map((x) => x + "-c2.webp").sort());
  const again = await runStorageGc(root, refs());
  expect([again.candidates.length, again.deleted]).toEqual([0, 0]);
});

it("caps deletions per run and finishes on the next run", async () => {
  const first = await runStorageGc(root, refs(), { maxDeletes: 10 });
  expect([first.deleted, first.remaining]).toEqual([10, 13]);
  // Paid masters are last in the order, so a capped run removes caches first.
  expect(existsSync(path.join(root, "editorial-images/magazine/illustrated-bbbbbbbbbbbb.webp"))).toBe(true);
  const second = await runStorageGc(root, refs(), { maxDeletes: 10 });
  const third = await runStorageGc(root, refs(), { maxDeletes: 10 });
  expect(first.deleted + second.deleted + third.deleted).toBe(23);
  expect(third.remaining).toBe(0);
});

it("never touches files younger than the grace period (an in-flight render)", async () => {
  put("editorial-images/magazine/new-story-ffffffffffff.webp", 100, Date.now());
  put("editorial-crops/new-story/wide-ffffffffffff-w1.webp", 100, Date.now());
  put("editorial-crops/new-story/wide-ffffffffffff-w1.webp.tmp-77", 100, Date.now());
  const r = await runStorageGc(root, refs());
  expect(r.young).toBe(3);
  expect(existsSync(path.join(root, "editorial-images/magazine/new-story-ffffffffffff.webp"))).toBe(true);
  expect(existsSync(path.join(root, "editorial-crops/new-story/wide-ffffffffffff-w1.webp"))).toBe(true);
});

it("refuses to delete when the database references no image but masters exist", async () => {
  const r = await runStorageGc(root, { images: new Map(), published: new Set() });
  expect(r.refused).toBe("no-image-rows");
  expect(r.deleted).toBe(0);
  expect(existsSync(path.join(root, "editorial-images/magazine/illustrated-aaaaaaaaaaaa.webp"))).toBe(true);
});

it("does not follow or delete symlinks inside the prefixes", async () => {
  const outside = mkdtempSync(path.join(tmpdir(), "kita-gc-outside-"));
  try {
    writeFileSync(path.join(outside, "precious.webp"), "x");
    symlinkSync(path.join(outside, "precious.webp"), path.join(root, "editorial-images/magazine/link-999999999999.webp"));
    symlinkSync(outside, path.join(root, "editorial-crops/linked-dir"));
    await runStorageGc(root, refs());
    expect(existsSync(path.join(outside, "precious.webp"))).toBe(true);
    expect(existsSync(path.join(root, "editorial-images/magazine/link-999999999999.webp"))).toBe(true);
  } finally {
    rmSync(outside, { recursive: true, force: true });
  }
});

it("measures the volume and every top-level folder", async () => {
  const u = await measureStorage(root);
  expect(u.total).toBeGreaterThan(0);
  expect(u.available).toBeLessThanOrEqual(u.total);
  const pre = u.dirs.find((d) => d.name === ".pre-v2-20261203");
  expect(pre).toMatchObject({ bytes: 5100, files: 2, truncated: false });
  expect(u.dirs.map((d) => d.name)).toEqual(expect.arrayContaining(["editorial-images", "editorial-crops", "photos", "avatars", "branding"]));
});

it("reclaims current regenerable covers under disk pressure after stale files are gone", async () => {
  await runStorageGc(root, refs());
  const plan = await planStorageGc(root, refs(), { coverBytesToReclaim: 1 });
  expect(plan.candidates).toHaveLength(1);
  expect(plan.candidates[0].key).toMatch(/^editorial-crops\/cover-only\/.*-c2\.webp$/);
  const result = await runStorageGc(root, refs(), { coverBytesToReclaim: 1 });
  expect(result.deleted).toBe(1);
  expect(existsSync(path.join(root, "editorial-images/magazine/illustrated-aaaaaaaaaaaa.webp"))).toBe(true);
});

it("distinguishes a storage shortfall from zero headroom and unknown thresholds", () => {
  expect(illustrationSpace(47, 48)).toEqual({ reserve: 48, margin: -1, below: true });
  expect(illustrationSpace(48, 48)).toEqual({ reserve: 48, margin: 0, below: false });
  expect(illustrationSpace(63, 48)?.margin).toBe(15);
  expect(illustrationSpace(63, NaN)).toBeNull();
});

it("counts only recognised editorial bytes before collection even under disk pressure", async () => {
  for (const coverBytesToReclaim of [0, 10000]) {
    const plan = await planStorageGc(root, refs(), { coverBytesToReclaim });
    expect(plan.scannedMasterBytes).toBe(3000);
    expect(plan.scannedCropBytes).toBe(2800);
  }
});

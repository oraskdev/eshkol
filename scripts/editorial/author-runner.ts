import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { guideCycle } from "./guide-author";
import { learningCycle } from "./learning-author";
import { ProviderPause } from "./model";
import { recheckOlderArithmetic } from "./numeric-backfill";
import { repairEarlierPaper } from "./repair-print";
import { printCycle } from "./print-author";
import { imageCycle } from "./images";
import { storageGcCycle } from "./storage-gc";
const db = new PrismaClient();
// Independent leases share one transactional spend reservation and one publication lock.
async function track(
  label: string,
  cycle: (db: PrismaClient) => Promise<boolean>,
) {
  for (;;) {
    let delay = 1500;
    try {
      if (!(await cycle(db))) delay = 300000;
    } catch (e) {
      console.info(
        "Editorial author paused",
        label,
        e instanceof ProviderPause ? e.message : "database",
      );
      delay = e instanceof ProviderPause ? e.delayMs : 60000;
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}
// Extra authors spend their time awaiting the provider. Start them only when the
// shared web container still has enough headroom for a PDF render and web traffic.
function hasHeadroom() {
  try {
    const limit = Number(readFileSync("/sys/fs/cgroup/memory.max", "utf8"));
    const current = Number(
      readFileSync("/sys/fs/cgroup/memory.current", "utf8"),
    );
    return (
      Number.isFinite(limit) &&
      current > 0 &&
      limit - current > 145 * 1024 * 1024
    );
  } catch {
    return false;
  }
}
async function auxiliary(
  delay: number,
  label: string,
  cycle: (db: PrismaClient) => Promise<boolean>,
) {
  await new Promise((resolve) => setTimeout(resolve, delay));
  return track(label, async (db) => {
    if (!hasHeadroom()) {
      await new Promise((resolve) => setTimeout(resolve, 30000));
      return true;
    }
    return cycle(db);
  });
}
// Storage housekeeping on the persistent disk (only this process has STORAGE_DIR besides the
// web server). Every 6 hours, or every 10 minutes while a capped run left work behind.
async function storageHousekeeping() {
  await new Promise((resolve) => setTimeout(resolve, 120000));
  for (;;) {
    let delay = 6 * 3600000;
    try {
      const r = await storageGcCycle(db);
      if (r.remaining > 0 && !r.refused && r.deleted > 0) delay = 600000;
    } catch (e) {
      console.info("Storage GC failed", (e as NodeJS.ErrnoException)?.code ?? "database");
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}
Promise.all([
  storageHousekeeping(),
  auxiliary(
    10000,
    "historical-arithmetic",
    async (db) =>
      (await recheckOlderArithmetic(db)) || (await repairEarlierPaper(db)),
  ),
  auxiliary(20000, "learning-capacity", learningCycle),
  auxiliary(65000, "worksheet-capacity", printCycle),
  auxiliary(
    45000,
    "magazine-capacity",
    async (db) =>
      (await guideCycle(db)) ||
      (await printCycle(db, "workshop")) ||
      (await printCycle(db)),
  ),
  auxiliary(85000, "workshop-application", (db) => printCycle(db, "workshop")),
  // One illustration at a time, news first. A single 1536x1024 re-encode needs ~30 MB, far
  // less than a PDF render, so it is not held behind the PDF headroom check.
  track("editorial-images", imageCycle),
  track("worksheet-filter-coverage", (db) => printCycle(db, "coverage")),
  track("catalogue-printables", printCycle),
  track(
    "magazine",
    async (db) =>
      (await guideCycle(db)) ||
      (await repairEarlierPaper(db)) ||
      (await printCycle(db)),
  ),
  track(
    "learning",
    async (db) => (await learningCycle(db, "lesson")) || (await printCycle(db)),
  ),
  track("learning-print", learningCycle),
])
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

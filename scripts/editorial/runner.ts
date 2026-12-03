import { PrismaClient } from "@prisma/client";
import { publishDailyGuide } from "./upcoming";
import { weeklyDigest } from "./digest";
import { recheckPublished } from "./recheck";
import { scan } from "./radar";
const db = new PrismaClient();
async function run() {
  do {
    try {
      await scan(db);
      await recheckPublished(db);
      const next = await publishDailyGuide(db);
      if (next) console.log("KitaMagazine published", next);
      await weeklyDigest(db);
    } catch (e) {
      console.error(
        "KitaRadar scan failed",
        e instanceof Error ? e.name : "error",
      );
      if (process.argv.includes("--once")) throw e;
    }
    if (process.argv.includes("--once")) break;
    await new Promise((resolve) =>
      setTimeout(resolve, 600000 - (Date.now() % 600000) + 1000),
    );
  } while (true);
}
run()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

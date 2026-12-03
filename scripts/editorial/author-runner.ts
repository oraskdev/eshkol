import { PrismaClient } from "@prisma/client";
import { guideCycle } from "./guide-author";
import { learningCycle } from "./learning-author";
import { ProviderPause } from "./model";
const db = new PrismaClient();
// Each track has only one request in flight. Both share the same atomic campaign budget.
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
Promise.all([track("magazine", guideCycle), track("learning", learningCycle)])
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

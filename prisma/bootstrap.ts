/**
 * Production boot step (see `npm run start:prod`): makes sure the database
 * has a classroom, an admin and the game/achievement catalogue. Safe to run
 * on every deploy.
 */
import { PrismaClient } from "@prisma/client";
import { runSeed } from "./seed-core";

const prisma = new PrismaClient();

runSeed(prisma)
  .then((r) => console.log(`[bootstrap] ok — ${r.children} children${r.fresh ? " (first boot: database seeded)" : ""}`))
  .catch((e) => {
    console.error("[bootstrap] failed", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

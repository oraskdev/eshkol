import { PrismaClient } from "@prisma/client";
import { runSeed } from "./seed-core";

const prisma = new PrismaClient();

runSeed(prisma)
  .then((r) => console.log(`[seed] done — classroom ${r.classRoomId}, ${r.children} children${r.fresh ? " (fresh database)" : ""}`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

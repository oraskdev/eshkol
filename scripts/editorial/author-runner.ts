import { PrismaClient } from "@prisma/client";
import { runAuthor } from "./guide-author";
const db = new PrismaClient();
runAuthor(db)
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());

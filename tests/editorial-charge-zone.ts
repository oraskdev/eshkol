import { PrismaClient } from "@prisma/client";

export async function withJerusalemSession(run: (db: PrismaClient, midnight: Date) => Promise<void>) {
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set("connection_limit", "1");
  const db = new PrismaClient({ datasourceUrl: url.toString() });
  try {
    await db.$executeRaw`SET TIME ZONE 'Asia/Jerusalem'`;
    const midnight = new Date();
    midnight.setUTCHours(0, 0, 0, 0);
    await run(db, midnight);
  } finally {
    await db.$disconnect();
  }
}

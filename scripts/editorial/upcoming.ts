import type { PrismaClient } from "@prisma/client";
import { readCatalog, upcomingRows } from "./catalog";

export async function publishDailyGuide(db: PrismaClient, now = new Date()) {
  const day = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  if (
    now < new Date("2026-12-04T06:00:00Z") ||
    now.getUTCHours() < 6 ||
    process.env.KITA_GUIDE_QUEUE === "off"
  )
    return;
  const ordered = upcomingRows().map((row) => row.slug);
  const validated = new Map(readCatalog(true).map((row) => [row.slug, row]));
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT pg_advisory_xact_lock(648723)::text`;
    const released = await tx.publication.findFirst({
      where: { channel: "magazine", publishedAt: { gte: day } },
    });
    if (released) return;
    const existing = new Set(
      (
        await tx.publication.findMany({
          where: { slug: { in: ordered } },
          select: { slug: true },
        })
      ).map((r) => r.slug),
    );
    const next = ordered.find((slug) => !existing.has(slug));
    if (!next) return;
    const row = validated.get(next)!;
    await tx.publication.create({
      data: { ...row, status: "PUBLISHED", publishedAt: now },
    });
    return next;
  });
}

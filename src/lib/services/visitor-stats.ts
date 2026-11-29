import { prisma } from "@/lib/db";

const DAY = 864e5;

export async function visitorStats(days: number) {
  const since = new Date(Date.now() - days * DAY);
  const where = { createdAt: { gte: since } };
  const [views, uniques, byDay, pages, referrers, devices, audiences, countries, live, recent] = await Promise.all([
    prisma.pageView.count({ where }),
    prisma.pageView.findMany({ where, distinct: ["visitor"], select: { visitor: true } }),
    prisma.$queryRaw<{ day: Date; views: bigint; visitors: bigint }[]>`
      SELECT date_trunc('day', "createdAt" AT TIME ZONE 'Asia/Jerusalem') AS day, count(*) AS views, count(DISTINCT visitor) AS visitors
      FROM "PageView" WHERE "createdAt" >= ${since} GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<{ path: string; views: bigint; visitors: bigint }[]>`
      SELECT path, count(*) AS views, count(DISTINCT visitor) AS visitors FROM "PageView" WHERE "createdAt" >= ${since} GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    prisma.pageView.groupBy({ by: ["referrer"], where: { ...where, referrer: { not: null } }, _count: true, orderBy: { _count: { referrer: "desc" } }, take: 10 }),
    prisma.pageView.groupBy({ by: ["device"], where, _count: true }),
    prisma.pageView.groupBy({ by: ["audience"], where, _count: true }),
    prisma.pageView.groupBy({ by: ["country"], where: { ...where, country: { not: null } }, _count: true, orderBy: { _count: { country: "desc" } }, take: 8 }),
    prisma.pageView.findMany({ where: { createdAt: { gte: new Date(Date.now() - 5 * 60_000) } }, distinct: ["visitor"], select: { visitor: true } }),
    prisma.pageView.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
  ]);
  return {
    views,
    uniques: uniques.length,
    live: live.length,
    byDay: byDay.map((r) => ({ day: r.day.toISOString().slice(0, 10), views: Number(r.views), visitors: Number(r.visitors) })),
    pages: pages.map((r) => ({ path: r.path, views: Number(r.views), visitors: Number(r.visitors) })),
    referrers: referrers.map((r) => ({ name: r.referrer!, count: r._count })),
    devices: devices.map((r) => ({ name: r.device, count: r._count })),
    audiences: audiences.map((r) => ({ name: r.audience, count: r._count })),
    countries: countries.map((r) => ({ name: r.country!, count: r._count })),
    recent,
  };
}

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { allPublicPaths } from "@/lib/public-site";

export async function visitorStats(days: number, bounds?: { since:Date; until:Date }) {
  const since = bounds?.since ?? new Date(Date.now() - days * 864e5);
  const until = bounds?.until ?? new Date();
  const timezone = bounds ? "UTC" : "Asia/Jerusalem";
  // Include real published news/magazine pages; never include arbitrary public-looking
  // paths supplied by the tracking client or private classroom paths.
  const articles = await prisma.publication.findMany({
    where: {status: "PUBLISHED", publishedAt: {lte: new Date()}, channel: {in: ["news", "magazine"]}},
    select: {channel: true, slug: true},
  });
  const paths = [...new Set([...allPublicPaths(), ...articles.map(a => "/" + a.channel + "/" + a.slug)])];
  const where = { createdAt: { gte: since, lt:until }, path: { in: paths } };
  const filter = Prisma.sql`"createdAt" >= ${since} AND "createdAt" < ${until} AND path IN (${Prisma.join(paths)})`;
  const [byDay, pages, referrers, devices, audiences, countries, active, recent] = await Promise.all([
    prisma.$queryRaw<{ day: string; views: bigint; visitors: bigint }[]>`
      SELECT to_char("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE ${timezone},'YYYY-MM-DD') AS day,
      count(*) AS views, count(DISTINCT visitor) AS visitors FROM "PageView" WHERE ${filter} GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw<{ path: string; views: bigint; visitors: bigint }[]>`
      SELECT path, count(*) AS views, count(DISTINCT visitor) AS visitors FROM "PageView" WHERE ${filter} GROUP BY 1 ORDER BY 2 DESC LIMIT 15`,
    prisma.pageView.groupBy({ by: ["referrer"], where: { ...where, referrer: { not: null } }, _count: true, orderBy: { _count: { referrer: "desc" } }, take: 10 }),
    prisma.pageView.groupBy({ by: ["device"], where, _count: true }),
    prisma.pageView.groupBy({ by: ["audience"], where, _count: true }),
    prisma.pageView.groupBy({ by: ["country"], where: { ...where, country: { not: null } }, _count: true, orderBy: { _count: { country: "desc" } }, take: 8 }),
    prisma.visitorPresence.groupBy({ by:["path"], where:{lastSeen:{gte:new Date(Date.now()-300_000)},path:{in:paths}},_count:true, orderBy:{_count:{path:"desc"}} }),
    prisma.pageView.findMany({ where, orderBy: { createdAt: "desc" }, take: 25 }),
  ]);
  return {
    views: byDay.reduce((n,r) => n + Number(r.views),0),
    uniques: byDay.reduce((n,r) => n + Number(r.visitors),0),
    live: active.reduce((n,r) => n + r._count,0),
    active: active.map(r => ({name:r.path,count:r._count})),
    byDay: byDay.map(r => ({day:r.day,views:Number(r.views),visitors:Number(r.visitors)})),
    pages: pages.map(r => ({path:r.path,views:Number(r.views),visitors:Number(r.visitors)})),
    referrers: referrers.map(r => ({name:r.referrer!,count:r._count})),
    devices: devices.map(r => ({name:r.device,count:r._count})),
    audiences: audiences.map(r => ({name:r.audience,count:r._count})),
    countries: countries.map(r => ({name:r.country!,count:r._count})),
    recent,
  };
}

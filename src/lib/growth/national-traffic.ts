import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { publishedMeasurementPaths } from "./public-measurement";
import { MIN_DAILY_VISITORS } from "./traffic-days";

type Window = { since: Date; until: Date };
type Aggregate = {
  kind: "day" | "page" | "referrer" | "device" | "country";
  label: string;
  views: bigint;
  visitors: bigint;
};

// Work from one snapshot. Removing a small day only from the chart would let its
// count be reconstructed from the range total or a filtered export.
export async function nationalTraffic(window: Window, summaryOnly = false) {
  const paths = await publishedMeasurementPaths();
  const minimum = MIN_DAILY_VISITORS;
  const breakdowns = summaryOnly ? Prisma.empty : Prisma.sql`
    UNION ALL
    SELECT CASE WHEN GROUPING(path)=0 THEN 'page'
                WHEN GROUPING(referrer)=0 THEN 'referrer'
                WHEN GROUPING(device)=0 THEN 'device'
                ELSE 'country' END,
           COALESCE(path,referrer,device,country), COUNT(*), COUNT(DISTINCT visitor)
    FROM scoped JOIN daily USING (day)
    WHERE daily.visitors >= ${minimum}
    GROUP BY GROUPING SETS ((path),(referrer),(device),(country))
    HAVING COUNT(DISTINCT visitor) >= ${minimum} AND COALESCE(path,referrer,device,country) IS NOT NULL`;
  const rows = await prisma.$queryRaw<Aggregate[]>`
    WITH scoped AS (
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, visitor, path, referrer, device, country
      FROM "PageView"
      WHERE "createdAt" >= ${window.since} AND "createdAt" < ${window.until}
        AND path IN (${Prisma.join(paths)})
    ), daily AS (
      SELECT day, COUNT(*) AS views, COUNT(DISTINCT visitor) AS visitors FROM scoped GROUP BY day
    )
    SELECT 'day' AS kind, day AS label, views, visitors FROM daily
    ${breakdowns}
    ORDER BY views DESC, label ASC`;
  const byDay = rows.filter(r => r.kind === "day").map(r => ({
    day: r.label, views: Number(r.views), visitors: Number(r.visitors),
  }));
  const visible = byDay.filter(d => d.visitors >= minimum);
  const groups = (kind: Aggregate["kind"], limit?: number) => rows
    .filter(r => r.kind === kind).slice(0, limit).map(r => ({name: r.label, count: Number(r.views)}));
  return {
    byDay,
    views: visible.length ? visible.reduce((sum, r) => sum + r.views, 0) : null,
    uniques: visible.length ? visible.reduce((sum, r) => sum + r.visitors, 0) : null,
    pages: rows.filter(r => r.kind === "page").slice(0, 15).map(r => ({
      path: r.label, views: Number(r.views), visitors: Number(r.visitors),
    })),
    referrers: groups("referrer", 10), devices: groups("device"), countries: groups("country", 8),
  };
}

export async function nationalPresence(now: Date) {
  const paths = await publishedMeasurementPaths();
  const rows = await prisma.visitorPresence.groupBy({
    by: ["path"], where: {lastSeen: {gte: new Date(+now - 300000)}, path: {in: paths}}, _count: true,
  });
  const total = rows.reduce((n, r) => n + r._count, 0);
  return {
    live: total > 0 && total < MIN_DAILY_VISITORS ? null : total,
    active: rows.filter(r => r._count >= MIN_DAILY_VISITORS).map(r => ({name:r.path, count:r._count})),
  };
}

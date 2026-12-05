import "server-only";
import { prisma } from "@/lib/db";
import { allPublicPaths } from "@/lib/public-site";
import type { growthPeriod } from "./period";

export const navigationSections = {
  all: "כל האתר", learn: "שיעורים", worksheets: "דפי עבודה", tools: "כלים",
  games: "משחקים", coloring: "צביעה", magazine: "מגזין", news: "חדשות", calendars: "לוחות שנה",
} as const;
export type NavigationSection = keyof typeof navigationSections;
export function navigationSection(input?: string): NavigationSection {
  return input && Object.hasOwn(navigationSections, input) ? input as NavigationSection : "all";
}
export async function publicNavigation(
  period: ReturnType<typeof growthPeriod>, from: NavigationSection, to: NavigationSection,
) {
  const articles = await prisma.publication.findMany({
    where: { channel: { in: ["news","magazine"] }, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { channel: true, slug: true },
  });
  const paths = [...new Set([...allPublicPaths(), ...articles.map(a => "/" + a.channel + "/" + a.slug)])];
  function selectPaths(section: NavigationSection) {
    return section === "all" ? paths : paths.filter(p => p === "/" + section || p.startsWith("/" + section + "/"));
  }
  const rows = await prisma.growthSignal.groupBy({
    by: ["bucket","path"],
    where: { kind: "navigation", day: { gte: period.first, lte: period.last },
      bucket: { in: selectPaths(from) }, path: { in: selectPaths(to) } },
    having: { count: { _sum: { gte: 3 } } }, _sum: { count: true },
    orderBy: [{ _sum: { count: "desc" } }, { bucket: "asc" }, { path: "asc" }], take: 25,
  });
  return rows.map(row => ({ from: row.bucket, to: row.path, count: row._sum.count ?? 0 }));
}

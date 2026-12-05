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
async function publishedPaths() {
  const articles = await prisma.publication.findMany({
    where: { channel: { in: ["news","magazine"] }, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { channel: true, slug: true },
  });
  return [...new Set([...allPublicPaths(), ...articles.map(a => "/" + a.channel + "/" + a.slug)])];
}

export async function publicNavigation(
  period: ReturnType<typeof growthPeriod>, from: NavigationSection, to: NavigationSection,
) {
  const paths = await publishedPaths();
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

export function previewMetric(value?: string | null) {
  return value === "opens" ? "opens" : "errors";
}

export async function publicPreviewEvents(
  period: ReturnType<typeof growthPeriod>,
  section: NavigationSection,
  metric: ReturnType<typeof previewMetric>,
) {
  const paths = (await publishedPaths()).filter(path =>
    section === "all" || path === "/" + section || path.startsWith("/" + section + "/")
  );
  const rows = await prisma.growthSignal.groupBy({
    by: ["path"],
    where: {
      kind: metric === "opens" ? "preview-open" : "preview-error",
      bucket: "all",
      day: { gte: period.first, lte: period.last },
      path: { in: paths },
    },
    having: { count: { _sum: { gte: 3 } } },
    _sum: { count: true },
    _max: { day: true },
    orderBy: [{ _sum: { count: "desc" } }, { path: "asc" }],
    take: 25,
  });
  return rows.map(row => ({
    path: row.path, count: row._sum.count ?? 0, lastDay: row._max.day ?? "",
  }));
}

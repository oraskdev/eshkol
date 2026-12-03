import { prisma } from "@/lib/db";
import { PUBLIC_PATHS, SITE } from "@/lib/public-site";
export const maps = [
  "site",
  "learning",
  "worksheets",
  "kindergarten",
  "teachers",
  "parents",
  "students",
  "exams",
  "games",
  "tools",
  "calendar",
  "magazine",
  "news",
  "recent-news",
];
export const xml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const respondXML = (s: string) =>
  new Response('<?xml version="1.0" encoding="UTF-8"?>' + s, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
const groupedHubs: Record<string, string> = {
  "/worksheets": "worksheets",
  "/kindergarten": "kindergarten",
  "/teachers": "teachers",
  "/parents": "parents",
  "/students": "students",
  "/bagrut": "exams",
  "/psychometric": "exams",
  "/games": "games",
  "/tools": "tools",
  "/calculators": "tools",
  "/ai-helper": "tools",
  "/calendars": "calendar",
};
export function sitemapGroup(path: string) {
  if (path.startsWith("/news/") && !PUBLIC_PATHS.includes(path)) return "news";
  if (path.startsWith("/magazine/") && !PUBLIC_PATHS.includes(path))
    return "magazine";
  if (path === "/learn" || path.startsWith("/learn/")) return "learning";
  if (path.startsWith("/calendars/")) return "calendar";
  if (path.startsWith("/studio/")) return "teachers";
  if (path.startsWith("/tools/")) return "tools";
  if (
    path.startsWith("/games/") ||
    [
      "/activities/first-grade-app",
      "/activities/sixth-grade-graduation-quiz",
    ].includes(path)
  )
    return "games";
  if (path.startsWith("/worksheets/")) return "worksheets";
  return groupedHubs[path] ?? "site";
}
export async function mapXML(map: string, now = new Date()) {
  if (!maps.includes(map)) return new Response(null, { status: 404 });
  const articles = ["magazine", "news", "recent-news"].includes(map);
  let content = "";
  if (articles) {
    const recent = map === "recent-news",
      rows = await prisma.publication.findMany({
        where: {
          channel: map === "magazine" ? map : "news",
          status: "PUBLISHED",
          publishedAt: {
            lte: now,
            ...(recent ? { gte: new Date(+now - 48 * 3600000) } : {}),
          },
        },
        orderBy: { publishedAt: "desc" },
        take: recent ? 1000 : 50000,
        select: {
          channel: true,
          slug: true,
          title: true,
          publishedAt: true,
          updatedAt: true,
        },
      });
    content = rows
      .map(
        (r) =>
          "<url><loc>" +
          SITE +
          "/" +
          r.channel +
          "/" +
          r.slug +
          "</loc><lastmod>" +
          r.updatedAt.toISOString() +
          "</lastmod>" +
          (recent
            ? "<news:news><news:publication><news:name>KitaNews</news:name><news:language>he</news:language></news:publication><news:publication_date>" +
              r.publishedAt!.toISOString() +
              "</news:publication_date><news:title>" +
              xml(r.title) +
              "</news:title></news:news>"
            : "") +
          "</url>",
      )
      .join("");
  } else
    content = PUBLIC_PATHS.filter((p) => sitemapGroup(p) === map)
      .map((p) => "<url><loc>" + SITE + p + "</loc></url>")
      .join("");
  return respondXML(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' +
      content +
      "</urlset>",
  );
}

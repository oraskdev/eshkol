import firstPublished from "../../../content/seo/first-published.json";
import { editionsFor, modifiedDate, publicationVariants, recentNewsLimit as recentLimit, recentNewsDuration } from "./news-editions";
import { LOCALES, localePath, TRANSLATED_PATHS } from "@/lib/i18n/config";
import { measurementRevisions } from "@/lib/learning/measurement-revisions";
import { prisma } from "@/lib/db";
import { allPublicPaths, SITE } from "@/lib/public-site";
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
  "languages",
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
  if (path.startsWith("/news/") && !allPublicPaths().includes(path))
    return "news";
  if (path.startsWith("/magazine/") && !allPublicPaths().includes(path))
    return "magazine";
  if (path === "/learn" || path.startsWith("/learn/")) return "learning";
  if (path.startsWith("/parents/")) return "parents";
  if (path.startsWith("/calendars/")) return "calendar";
  if (path === "/coloring" || path.startsWith("/coloring/")) return "kindergarten";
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
// Even a full shard of our bounded, ASCII canonical slugs stays below 50 MiB.
export const sitemapPageSize = 50000;
// Keep every news story and its language variants in the same shard.
const shardSize = (map:string) => map === "news" ? Math.floor(sitemapPageSize/LOCALES.length) : sitemapPageSize;
function publicGroups() {
  const grouped = new Map<string, string[]>();
  for (const path of allPublicPaths()) {
    const key = sitemapGroup(path);
    const group = grouped.get(key) ?? [];
    group.push(path);
    grouped.set(key, group);
  }
  return grouped;
}
export function sitemapFiles(counts: Record<string, number>) {
  return maps.flatMap((name) => {
    const pages =
      name === "recent-news"
        ? 1
        : Math.max(1, Math.ceil((counts[name] ?? 0) / shardSize(name)));
    return Array.from({ length: pages }, (_, i) =>
      i ? name + "-" + (i + 1) : name,
    );
  });
}
export async function indexXML(now = new Date()) {
  const counts: Record<string, number> = Object.fromEntries(
    [...publicGroups()].map(([name, paths]) => [name, paths.length]),
  );
  const publications = await prisma.publication.groupBy({
    by: ["channel"],
    where: {
      channel: { in: ["magazine", "news"] },
      status: "PUBLISHED",
      publishedAt: { lte: now },
    },
    _count: { _all: true },
  });
  for (const r of publications) counts[r.channel] = r._count._all;
  counts.languages = TRANSLATED_PATHS.size * (LOCALES.length - 1);
  return respondXML(
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      sitemapFiles(counts)
        .map(
          (name) =>
            "<sitemap><loc>" +
            SITE +
            "/sitemaps/" +
            name +
            ".xml</loc></sitemap>",
        )
        .join("") +
      "</sitemapindex>",
  );
}
function alternates(path: string) {
  return LOCALES.map((l) => '<xhtml:link rel="alternate" hreflang="' + l + '" href="' + xml(SITE + localePath(l, path)) + '"/>').join("") +
    '<xhtml:link rel="alternate" hreflang="x-default" href="' + xml(SITE + path) + '"/>';
}

// A News archive also changes when a story appears. Use the same public
// window and translation digest as Archive. Don't use build or request time.
async function latestNewsCard(now: Date, translated: boolean) {
  const where = { channel: "news", status: "PUBLISHED" as const, publishedAt: { lte: now } };
  if (!translated) {
    const row = await prisma.publication.findFirst({
      where, orderBy: { publishedAt: "desc" }, select: { publishedAt: true },
    });
    return row?.publishedAt?.toISOString();
  }
  // Translations are approved together. Walk past pending corrections,
  // loading only a bounded number of article bodies at once.
  const take = 20;
  const page = (cursor?: string) => prisma.publication.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
    ...(cursor ? { cursor: { slug: cursor }, skip: 1 } : {}),
    take,
    select: { slug: true, title: true, intro: true, publishedAt: true, sections: true },
  });
  let rows = await page();
  for (;;) {
    const newest = rows.find(row => editionsFor(row));
    if (newest || rows.length < take) return newest?.publishedAt?.toISOString();
    rows = await page(rows[rows.length - 1].slug);
  }
}

function sitemapEntry(path: string, extra = "", latestCard?: string) {
  // A recorded revision wins; otherwise the date the page was first published (git history).
  const recorded = measurementRevisions[path] ?? (firstPublished as Record<string, string>)[path];
  const revised = latestCard && (!recorded || latestCard > recorded) ? latestCard : recorded;
  return "<url><loc>" + xml(SITE + path) + "</loc>" +
    (revised ? "<lastmod>" + revised + "</lastmod>" : "") + extra + "</url>";
}

export async function mapXML(file: string, now = new Date()) {
  const match = /^([a-z]+(?:-[a-z]+)*)(?:-([1-9][0-9]{0,4}))?$/.exec(file);
  if (
    !match ||
    !maps.includes(match[1]) ||
    match[2] === "1" ||
    (match[1] === "recent-news" && match[2])
  )
    return new Response(null, { status: 404 });
  const map = match[1],
    page = Number(match[2] ?? 1);
  const offset = (page - 1) * shardSize(map);
  if (offset > 2147483647) return new Response(null, { status: 404 });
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
            ...(recent ? { gte: new Date(+now - recentNewsDuration) } : {}),
          },
        },
        orderBy: recent
          ? [{ publishedAt: "desc" }, { slug: "asc" }]
          : [{ slug: "asc" }],
        skip: offset,
        take: recent ? recentLimit : shardSize(map),
        select: {
          channel: true,
          slug: true,
          title: true,
          ...(map !== "magazine" ? {intro:true,sections:true} : {}),
          publishedAt: true,
          updatedAt: true,
        },
      });
    content = rows
      .flatMap(row => {
        const variants = publicationVariants({ ...row, intro: row.intro ?? "", sections: row.sections ?? [] });
        // Only approved, digest-matched translations have reciprocal URLs.
        // Keep the 48-hour Google News feed independent of the regular sitemap.
        const links = !recent && variants.length > 1 ? alternates("/news/" + row.slug) : "";
        return variants.map(edition => ({ ...edition, links }));
      })
      .slice(0,recent ? recentLimit : sitemapPageSize)
      .map(
        (r) =>
          "<url><loc>" +
          SITE +
          xml(localePath(r.language, "/" + r.channel + "/" + r.slug)) +
          "</loc><lastmod>" +
          modifiedDate(r.updatedAt, r.revised ?? (r.channel === "magazine" ? measurementRevisions["/magazine/" + r.slug] ?? null : null)) +
          "</lastmod>" + r.links +
          (recent
            ? "<news:news><news:publication><news:name>KitaNews</news:name><news:language>" + r.language + "</news:language></news:publication><news:publication_date>" +
              r.publishedAt!.toISOString() +
              "</news:publication_date><news:title>" +
              xml(r.title) +
              "</news:title></news:news>"
            : "") +
          "</url>",
      )
      .join("");
  } else if (map === "languages") {
    // Arabic, English and Russian versions of fully translated pages, each listing every language.
    const latest = await latestNewsCard(now, true);
    const paths = [...TRANSLATED_PATHS];
    content = paths
      .flatMap((path) => LOCALES.filter((l) => l !== "he").map((l) => sitemapEntry(localePath(l, path), alternates(path), path === "/news" ? latest : undefined)))
      .slice(offset, offset + sitemapPageSize)
      .join("");
  } else {
    const latest = map === "site" ? await latestNewsCard(now, false) : undefined;
    content = (publicGroups().get(map) ?? [])
      .slice(offset, offset + sitemapPageSize)
      .map((path) => sitemapEntry(path, TRANSLATED_PATHS.has(path) ? alternates(path) : "", path === "/news" ? latest : undefined))
      .join("");
  }
  if (page > 1 && !content) return new Response(null, { status: 404 });
  return respondXML(
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
      content +
      "</urlset>",
  );
}

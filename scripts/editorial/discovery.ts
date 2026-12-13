import { createHash, randomUUID } from "node:crypto";
import { recordDiscovery } from "./opportunities";
import { XMLParser } from "fast-xml-parser";
import robotsParser from "robots-parser";
import type { PrismaClient } from "@prisma/client";
import verifiedFeeds from "../../content/completion/source-checks.json";
const domestic = new Set(
  verifiedFeeds.filter((r) => r.locality === "IL").map((r) => r.key),
);
export const feeds = [
  {
    key: "nasa-skywatch",
    label: "NASA Science · מדריכי שמיים",
    url: "https://science.nasa.gov/category/solar-system/skywatching/feed/",
  },
  {
    key: "hit",
    label: "המכון הטכנולוגי חולון",
    url: "https://www.hit.ac.il/feed/",
  },
  {
    key: "haifa-university",
    label: "אוניברסיטת חיפה",
    url: "https://www.haifa.ac.il/feed/",
  },
  {
    key: "community-centers",
    label: "החברה למתנ״סים",
    url: "https://www.matnasim.org.il/blog-feed.xml",
  },
  {
    key: "wisconsin",
    label: "אוניברסיטת ויסקונסין במדיסון",
    url: "https://news.wisc.edu/feed/",
  },
  { key: "che", label: "המועצה להשכלה גבוהה", url: "https://che.org.il/feed/" },
  {
    key: "nite",
    label: "המרכז הארצי לבחינות ולהערכה",
    url: "https://www.nite.org.il/feed/",
  },
  {
    key: "nasa-education",
    label: "NASA · משאבי הוראה",
    url: "https://www.nasa.gov/learning-resources/feed/",
  },
  ...verifiedFeeds.map(({ key, label, url }) => ({ key, label, url })),
];
// WordPress tracking plugins append utm_* campaign parameters to every feed link.
// They never change the article, so they are removed; any other query string is
// kept, and the strict article-address check downstream still rejects it.
export function cleanLink(link: unknown) {
  if (typeof link !== "string") return link;
  const decoded = link.trim().replace(/&(?:#0*38|amp);/g, "&");
  if (!URL.canParse(decoded)) return link;
  const u = new URL(decoded);
  const keys = [...u.searchParams.keys()];
  if (!keys.some((k) => /^utm_/i.test(k))) return link;
  for (const k of keys) if (/^utm_/i.test(k)) u.searchParams.delete(k);
  return u.href.replace(/\?$/, "");
}
export function parseFeed(raw: string) {
  if (/<!DOCTYPE|<!ENTITY/i.test(raw))
    throw new Error("Unsupported feed declarations");
  const parsed = new XMLParser({
    ignoreAttributes: false,
    processEntities: false,
  }).parse(raw.trim());
  const list = (value: any): any[] =>
    value == null ? [] : Array.isArray(value) ? value : [value];
  if (parsed.rss?.channel)
    return {
      ttl: Number(parsed.rss.channel.ttl) || 0,
      items: list(parsed.rss.channel.item).map((item) =>
        item && typeof item === "object" ? { ...item, link: cleanLink(item.link) } : item,
      ),
    };
  if (parsed.feed) {
    const items = list(parsed.feed.entry).map((item) => ({
      title:
        typeof item.title === "string" ? item.title : item.title?.["#text"],
      link: cleanLink(
        list(item.link).find(
          (link) => !link["@_rel"] || link["@_rel"] === "alternate",
        )?.["@_href"],
      ),
      pubDate: item.published ?? item.updated,
    }));
    return { ttl: 0, items };
  }
  throw new Error("Expected RSS or Atom feed");
}
const agent = "KitaAlef-Editorial";
export async function bounded(r: Response) {
  const parts: Uint8Array[] = [];
  let bytes = 0;
  const rd = r.body!.getReader();
  while (true) {
    const { done, value } = await rd.read();
    if (done) break;
    bytes += value.length;
    if (bytes > 512000) {
      await rd.cancel();
      throw new Error("Feed size exceeds limit");
    }
    parts.push(value);
  }
  return Buffer.concat(parts).toString("utf8");
}
export async function discover(db: PrismaClient, now: Date) {
  let checked = 0;
  await db.newsSource.createMany({
    data: feeds.map((feed) => ({ ...feed, nextAt: now, state: "READY" })),
    skipDuplicates: true,
  });
  async function inspect(feed: (typeof feeds)[number]) {
    const origin = new URL(feed.url).origin;
    const row = await db.newsSource.findUniqueOrThrow({
      where: { key: feed.key },
    });
    const leaseId = randomUUID();
    const claim = await db.newsSource.updateMany({
      where: {
        key: feed.key,
        nextAt: { lte: now },
        OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }],
      },
      data: { leaseId, leaseUntil: new Date(+now + 120000) },
    });
    if (!claim.count) return;
    checked++;
    try {
      const opts = {
        redirect: "error" as const,
        headers: {
          "User-Agent": agent + " (+https://kitaalef.com/news/editorial)",
        },
        signal: AbortSignal.timeout(15000),
      };
      let minimumMinutes = ["nite", "che"].includes(feed.key)
        ? 15
        : domestic.has(feed.key)
          ? 60
          : 360;
      const robots = await fetch(origin + "/robots.txt", opts);
      if (!robots.ok && robots.status !== 404)
        throw new Error("Robots unavailable");
      if (robots.ok) {
        const raw = await bounded(robots);
        const rules = robotsParser(origin + "/robots.txt", raw);
        minimumMinutes = Math.max(
          minimumMinutes,
          Math.ceil((rules.getCrawlDelay(agent) || 0) / 60),
        );
        if (raw.includes("<html") || rules.isAllowed(feed.url, agent) === false)
          throw new Error("Feed permission not confirmed");
      }
      const r = await fetch(feed.url, {
        ...opts,
        signal: AbortSignal.timeout(15000),
        headers: {
          ...opts.headers,
          ...(row.etag ? { "If-None-Match": row.etag } : {}),
          ...(row.lastModified
            ? { "If-Modified-Since": row.lastModified }
            : {}),
        },
      });
      const maxAge = /(?:^|,)\s*max-age=(\d+)/i.exec(
        r.headers.get("cache-control") ?? "",
      );
      if (maxAge)
        minimumMinutes = Math.max(
          minimumMinutes,
          Math.ceil(Number(maxAge[1]) / 60),
        );
      if (r.status === 304 && row.checkedAt)
        minimumMinutes = Math.max(
          minimumMinutes,
          Math.ceil((+row.nextAt - +row.checkedAt) / 60000),
        );
      if (r.status !== 304) {
        if (!r.ok || !/xml|rss|atom/i.test(r.headers.get("content-type") || ""))
          throw new Error("Invalid feed HTTP " + r.status);
        const raw = await bounded(r);
        const { ttl, items } = parseFeed(raw);
        minimumMinutes = Math.max(minimumMinutes, ttl);
        if (
          feed.key.startsWith("press-") &&
          !items.some(
            (item) =>
              typeof item.title === "string" &&
              typeof item.link === "string" &&
              URL.canParse(item.link) &&
              new URL(item.link).origin === origin &&
              Number.isFinite(Date.parse(item.pubDate)),
          )
        )
          throw Error("No attributable dated records");
        for (const item of items.slice(0, 15)) {
          if (
            typeof item.link !== "string" ||
            typeof item.title !== "string" ||
            !URL.canParse(item.link) ||
            new URL(item.link).origin !== origin
          )
            continue;
          const eventAt = new Date(item.pubDate);
          if (
            !Number.isFinite(+eventAt) ||
            +eventAt > +now ||
            +now - +eventAt > 7 * 86400000
          )
            continue;
          const key = createHash("sha256").update(item.link).digest("hex");
          await db.newsRecord.upsert({
            where: { key },
            create: {
              key,
              source: feed.key,
              url: item.link,
              title: item.title.replace(/<[^>]*>/g, "").slice(0, 160),
              eventAt,
              status: "REVIEW_REQUIRED",
              stages: ["FETCHED", "CLASSIFIED", "REVIEW_REQUIRED"],
              evidence: [
                {
                  url: item.link,
                  retrieved: now.toISOString(),
                  published: eventAt.toISOString(),
                  dateMeaning:
                    "feed publication; event date requires confirmation",
                  sourceHash: createHash("sha256")
                    .update(
                      JSON.stringify([item.title, item.link, item.pubDate]),
                    )
                    .digest("hex"),
                  rights:
                    "Publisher metadata only; third-party text and imagery excluded",
                  endpoint: feed.url,
                },
              ],
            },
            update: {},
          });
          await recordDiscovery(
            db,
            key,
            item.title.slice(0, 160),
            item.link,
            now,
          );
        }
      }
      await db.newsSource.updateMany({
        where: { key: feed.key, leaseId },
        data: {
          state: "HEALTHY",
          failures: 0,
          checkedAt: now,
          succeededAt: now,
          nextAt: new Date(+now + minimumMinutes * 60000),
          leaseId: null,
          leaseUntil: null,
          detail: null,
          ...(r.status === 304
            ? {}
            : {
                etag: r.headers.get("etag"),
                lastModified: r.headers.get("last-modified"),
              }),
        },
      });
    } catch (e) {
      await db.newsSource.updateMany({
        where: { key: feed.key, leaseId },
        data: {
          state: row.failures >= 4 ? "QUARANTINED" : "RETRY",
          failures: { increment: 1 },
          checkedAt: now,
          detail: (e instanceof Error ? e.message : "Feed unavailable").slice(
            0,
            160,
          ),
          leaseId: null,
          leaseUntil: null,
          nextAt: new Date(
            +now +
              Math.min(
                24 * 3600000,
                600000 * 2 ** Math.min(row.failures + 1, 8),
              ),
          ),
        },
      });
    }
  }
  // Limit both outbound requests and simultaneous database work on the shared web service.
  const remaining = feeds.values();
  async function consume() {
    for (const feed of remaining) await inspect(feed);
  }
  await Promise.all([consume(), consume(), consume()]);
  return checked;
}

import { createHash, randomUUID } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import robotsParser from "robots-parser";
import type { PrismaClient } from "@prisma/client";
export const feeds = [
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
];
const agent = "KitaAlef-Editorial";
async function bounded(r: Response) {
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
  for (const feed of feeds) {
    const origin = new URL(feed.url).origin;
    const row = await db.newsSource.upsert({
      where: { key: feed.key },
      create: { ...feed, nextAt: now, state: "READY" },
      update: {},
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
    if (!claim.count) continue;
    checked++;
    try {
      const opts = {
        redirect: "error" as const,
        headers: {
          "User-Agent": agent + " (+https://kitaalef.com/news/editorial)",
        },
        signal: AbortSignal.timeout(15000),
      };
      const robots = await fetch(origin + "/robots.txt", opts);
      if (!robots.ok && robots.status !== 404)
        throw new Error("Robots unavailable");
      if (robots.ok) {
        const raw = await bounded(robots);
        const rules = robotsParser(origin + "/robots.txt", raw);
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
      if (r.status !== 304) {
        if (!r.ok || !/xml|rss|atom/i.test(r.headers.get("content-type") || ""))
          throw new Error("Invalid feed HTTP " + r.status);
        const raw = await bounded(r);
        if (/<!DOCTYPE|<!ENTITY/i.test(raw))
          throw new Error("Unsupported feed declarations");
        const channel = new XMLParser({
          ignoreAttributes: true,
          processEntities: false,
        }).parse(raw.trim()).rss?.channel;
        if (!channel) throw new Error("Expected RSS channel");
        const items = Array.isArray(channel.item)
          ? channel.item
          : channel.item
            ? [channel.item]
            : [];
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
                },
              ],
            },
            update: {},
          });
        }
      }
      await db.newsSource.updateMany({
        where: { key: feed.key, leaseId },
        data: {
          state: "HEALTHY",
          failures: 0,
          checkedAt: now,
          succeededAt: now,
          nextAt: new Date(+now + 6 * 3600000),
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
  return checked;
}

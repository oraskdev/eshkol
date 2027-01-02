import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";
import { XMLParser } from "fast-xml-parser";
import { publicationVariants } from "../../src/lib/editorial/news-editions";
import { localePath } from "../../src/lib/i18n/config";
import { SITE } from "../../src/lib/public-site";

import { activityEditions, gradeCollections, catalogAck, indexNowStateKey as STATE, newsCatalogs } from "../../src/lib/growth/news-catalog-receipts";
import { measurementRevisions, worksheetEdits } from "../../src/lib/learning/measurement-revisions";

// Keep the original URL hashes for rollback. A separate prefixed marker tracks
// a reviewed lesson, worksheet or catalog revision, only when the live sitemap confirms its date.
// Start at rollout to avoid replaying the historical catalogue.
const REVISION_START = "2026-12-17";
// Runs once per release after that release serves traffic; only sitemap URLs are sent.
const ENDPOINT = "https://www.bing.com/indexnow";

const LIMIT = 10000; // IndexNow maximum per request.
const parser = new XMLParser({ isArray: (n) => n === "sitemap" || n === "url" });
const digest = (url: string) => createHash("sha256").update(url).digest("hex").slice(0, 12);

// 5xx while Render switches instances: skip this cycle quietly; release-crawl reports lasting outages.
export class Transient extends Error {
  constructor(status: number) {
    super("HTTP " + status);
  }
}

async function read(url: string, fetcher: typeof fetch) {
  if (new URL(url).origin !== SITE) throw Error("Foreign destination");
  const res = await fetcher(url, {
    headers: { "User-Agent": "KitaAlef-IndexNow/1.0" },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (res.status >= 500) throw new Transient(res.status);
  if (!res.ok) throw Error("IndexNow read failed " + new URL(url).pathname + " HTTP " + res.status);
  return res.text();
}

export function indexNowKey(dir = path.join(process.cwd(), "public")) {
  const keys = readdirSync(dir).filter((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  return keys.length === 1 ? keys[0].slice(0, 32) : null;
}

async function inventory(fetcher: typeof fetch) {
  const revisions = new Map<string, string>();
  const collections = new Map([...newsCatalogs, ...activityEditions, ...gradeCollections].map(row => [row.path, row]));
  const index = parser.parse(await read(SITE + "/sitemap.xml", fetcher)).sitemapindex.sitemap as { loc: string }[];
  const urls = new Set<string>();
  for (const { loc } of index)
    for (const row of parser.parse(await read(loc, fetcher)).urlset?.url ?? []) {
      if (typeof row.loc !== "string") continue;
      const url = new URL(row.loc);
      if (url.origin !== SITE || url.href !== SITE + url.pathname) continue;
      urls.add(url.href);
      const catalog = collections.get(url.pathname);
      if (catalog?.marker && catalog.date === row.lastmod) revisions.set(url.href, catalog.marker);
      // A new worksheet already gets a URL receipt. Only track explicit edits
      // to existing standalone sheets, never bulk publication or grade dates.
      const revised = /^\/worksheets\/[a-z0-9-]+$/.test(url.pathname)
        ? worksheetEdits[url.pathname]
        : /^\/learn\/[a-z0-9-]+$/.test(url.pathname) ? measurementRevisions[url.pathname] : undefined;
      if (revised && revised >= REVISION_START && revised === row.lastmod) {
        revisions.set(url.href, "r:" + digest(url.href + "#" + revised));
      }
    }
  return { urls: [...urls], revisions };
}

export async function sitemapUrls(fetcher: typeof fetch = fetch) {
  return (await inventory(fetcher)).urls;
}

export async function submitIndexNow(db: PrismaClient, fetcher: typeof fetch = fetch, commit = process.env.RENDER_GIT_COMMIT) {
  if (process.env.KITA_INDEXNOW === "off" || !commit || !/^[a-f0-9]{40}$/.test(commit)) return null;
  const key = indexNowKey();
  if (!key) return null;
  const prior = await db.editorialOpportunity.findUnique({ where: { key: STATE } });
  if (prior?.query === commit) return null; // Already done for this release.
  // During the deploy switchover the old instance can answer 502; that just means "not yet".
  const progress = await read(SITE + "/api/editorial/progress", fetcher).then(JSON.parse, () => null);
  if (progress?.release !== commit) return null; // Traffic has not switched to this release yet.
  const sent = new Set<string>(prior ? JSON.parse(prior.reason) : []);
  const all = await inventory(fetcher).catch((e) => {
    if (e instanceof Transient) return null;
    throw e;
  });
  if (!all) return null;
  const fresh = all.urls.filter(u => !sent.has(all.revisions.get(u) ?? digest(u))).slice(0, LIMIT);
  const edits = fresh.filter(u => all.revisions.has(u) && sent.has(digest(u)));
  if (fresh.length) {
    const res = await fetcher(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": "KitaAlef-IndexNow/1.0" },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: SITE + "/" + key + ".txt", urlList: fresh }),
      signal: AbortSignal.timeout(30000),
    });
    // 200 = accepted, 202 = accepted pending key validation. Anything else is retried next cycle.
    if (res.status !== 200 && res.status !== 202) throw Error("IndexNow HTTP " + res.status);
    const received = new Date();
    const catalogs = newsCatalogs.filter(({ path, marker }) =>
      marker && all.revisions.get(SITE + path) === marker && fresh.includes(SITE + path));
    const editions = activityEditions.filter(({ path, marker }) =>
      all.revisions.get(SITE + path) === marker && fresh.includes(SITE + path));
    const grades = gradeCollections.filter(({ path, marker }) =>
      all.revisions.get(SITE + path) === marker && fresh.includes(SITE + path));
    for (const { marker } of [...catalogs, ...editions, ...grades]) {
      if (marker) sent.add(catalogAck(marker, res.status, received));
    }
    if (grades.length) console.info("IndexNow grade collections", JSON.stringify({
      commit, status: res.status, received: received.toISOString(),
      revisions: grades.map(({path, date}) => ({path, date})),
    }));
    if (catalogs.length) console.info("IndexNow news catalogs", JSON.stringify({
      commit, status: res.status, received: received.toISOString(),
      revisions: catalogs.map(({path,date}) => ({path,date})),
    }));
    if (editions.length) console.info("IndexNow news activities", JSON.stringify({
      commit, status: res.status, received: received.toISOString(),
      revisions: editions.map(({path,date}) => ({path,date})),
    }));
    for (const u of fresh) {
      sent.add(digest(u));
      const revision = all.revisions.get(u);
      if (revision) sent.add(revision);
    }
    for (const [prefix, label] of [["/learn/", "IndexNow lesson revisions"], ["/worksheets/", "IndexNow worksheet revisions"]] as const) {
      const paths = edits.map(u => new URL(u).pathname).filter(p =>
        p.startsWith(prefix) && (prefix === "/learn/" || worksheetEdits[p]));
      // Keep each receipt short without losing paths from a larger lesson revision.
      // Only the log is split. The provider still receives one request.
      const end = prefix === "/learn/" ? paths.length : Math.min(paths.length, 20);
      for (let offset = 0; offset < end; offset += 20) {
        console.info(label, JSON.stringify({
          commit, status: res.status, count: paths.length,
          ...(end > 20 ? { offset } : {}),
          paths: paths.slice(offset, offset + 20),
        }));
      }
    }
  }
  const data = { cluster: "indexnow", query: commit, state: "SUBMITTED", source: ENDPOINT, reason: JSON.stringify([...sent]), assessedAt: new Date() };
  await db.editorialOpportunity.upsert({ where: { key: STATE }, create: { key: STATE, ...data }, update: data });
  console.info("IndexNow submitted", JSON.stringify({ urls: fresh.length, known: [...sent].filter(id => !id.startsWith("r:")).length }));
  return fresh.length;
}

/** Keep one request per publication, including only digest-matched public editions. */
export function announceNewsEditions(
  row: { slug: string; title: string; intro: string; sections: unknown },
  fetcher: typeof fetch = fetch,
  commit = process.env.RENDER_GIT_COMMIT,
) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)) return Promise.resolve(false);
  const paths = publicationVariants({ ...row, channel: "news" }).map(
    ({ language }) => localePath(language, "/news/" + row.slug),
  );
  return announcePaths(paths, fetcher, commit);
}

export function announceUrl(
  pathname: string,
  fetcher: typeof fetch = fetch,
  commit = process.env.RENDER_GIT_COMMIT,
  keyDir?: string,
) {
  return announcePaths([pathname], fetcher, commit, keyDir);
}

// Failed pings remain eligible for the per-release sitemap submission.
async function announcePaths(
  paths: string[], fetcher: typeof fetch, commit?: string, keyDir?: string,
) {
  try {
    if (process.env.KITA_INDEXNOW === "off" || !commit || !/^[a-f0-9]{40}$/.test(commit)) return false;
    const key = indexNowKey(keyDir);
    if (!key) return false;
    const urls = paths.map(path => new URL(path, SITE));
    if (urls.some(url => url.origin !== SITE || url.search || url.hash)) return false;
    const res = await fetcher(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": "KitaAlef-IndexNow/1.0" },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: SITE + "/" + key + ".txt", urlList: urls.map(url => url.href) }),
      signal: AbortSignal.timeout(15000),
    });
    if (res.status !== 200 && res.status !== 202) {
      console.warn("IndexNow publish ping failed", paths.join(" "), "HTTP " + res.status);
      return false;
    }
    console.info("IndexNow publish ping", paths.join(" "), "HTTP", res.status);
    return true;
  } catch (e) {
    console.warn("IndexNow publish ping failed", e instanceof Error ? e.message.slice(0, 120) : "error");
    return false;
  }
}

/** Public path of a Publication row: /news/<slug> or /magazine/<slug>. */
export const announcePublication = (channel: string, slug: string, fetcher?: typeof fetch) =>
  announceUrl("/" + channel + "/" + encodeURIComponent(slug), fetcher);

/**
 * Sends a batch of this site's own URLs to IndexNow (used by the SEO autopilot for pages Google
 * has not indexed yet). Same key, host and production-release checks as the other senders.
 * Never throws: returns "skipped" when IndexNow is off or not configured here (dev, tests).
 */
export async function submitIndexNowUrls(
  urls: string[],
  fetcher: typeof fetch = fetch,
  commit = process.env.RENDER_GIT_COMMIT,
  keyDir?: string,
): Promise<{ status: "skipped" | "sent" | "failed"; detail: string }> {
  try {
    if (process.env.KITA_INDEXNOW === "off" || !commit || !/^[a-f0-9]{40}$/.test(commit)) return { status: "skipped", detail: "IndexNow off outside production" };
    const key = indexNowKey(keyDir);
    if (!key) return { status: "skipped", detail: "no IndexNow key file" };
    const own = [...new Set(urls)].filter((u) => URL.canParse(u) && new URL(u).origin === SITE && !new URL(u).search && !new URL(u).hash).slice(0, LIMIT);
    if (!own.length) return { status: "skipped", detail: "no URLs" };
    const res = await fetcher(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": "KitaAlef-IndexNow/1.0" },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: SITE + "/" + key + ".txt", urlList: own }),
      signal: AbortSignal.timeout(30000),
    });
    if (res.status !== 200 && res.status !== 202) return { status: "failed", detail: "HTTP " + res.status };
    return { status: "sent", detail: own.length + " URLs, HTTP " + res.status };
  } catch (e) {
    return { status: "failed", detail: e instanceof Error ? e.message.slice(0, 120) : "error" };
  }
}

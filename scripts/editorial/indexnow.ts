import { createHash } from "node:crypto";
import { readdirSync } from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";
import { XMLParser } from "fast-xml-parser";
import { SITE } from "../../src/lib/public-site";

// Tells Bing (and the other IndexNow engines) about public URLs it has not been sent yet.
// Runs once per release after that release serves traffic; only sitemap URLs are sent.
const ENDPOINT = "https://www.bing.com/indexnow";
const STATE = "indexnow-sent";
const LIMIT = 10000; // IndexNow maximum per request.
const parser = new XMLParser({ isArray: (n) => n === "sitemap" || n === "url" });
const digest = (url: string) => createHash("sha256").update(url).digest("hex").slice(0, 12);

// 5xx while Render switches instances: skip this cycle quietly; release-crawl reports lasting outages.
class Transient extends Error {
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

export async function sitemapUrls(fetcher: typeof fetch = fetch) {
  const index = parser.parse(await read(SITE + "/sitemap.xml", fetcher)).sitemapindex.sitemap as { loc: string }[];
  const urls = new Set<string>();
  for (const { loc } of index)
    for (const row of parser.parse(await read(loc, fetcher)).urlset?.url ?? [])
      if (typeof row.loc === "string" && new URL(row.loc).origin === SITE) urls.add(row.loc);
  return [...urls];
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
  const all = await sitemapUrls(fetcher).catch((e) => {
    if (e instanceof Transient) return null;
    throw e;
  });
  if (!all) return null;
  const fresh = all.filter((u) => !sent.has(digest(u))).slice(0, LIMIT);
  if (fresh.length) {
    const res = await fetcher(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", "User-Agent": "KitaAlef-IndexNow/1.0" },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: SITE + "/" + key + ".txt", urlList: fresh }),
      signal: AbortSignal.timeout(30000),
    });
    // 200 = accepted, 202 = accepted pending key validation. Anything else is retried next cycle.
    if (res.status !== 200 && res.status !== 202) throw Error("IndexNow HTTP " + res.status);
    for (const u of fresh) sent.add(digest(u));
  }
  const data = { cluster: "indexnow", query: commit, state: "SUBMITTED", source: ENDPOINT, reason: JSON.stringify([...sent]), assessedAt: new Date() };
  await db.editorialOpportunity.upsert({ where: { key: STATE }, create: { key: STATE, ...data }, update: data });
  console.info("IndexNow submitted", JSON.stringify({ urls: fresh.length, known: sent.size }));
  return fresh.length;
}

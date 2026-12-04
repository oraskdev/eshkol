import "server-only";
import { createSign } from "node:crypto";
import { readFile } from "node:fs/promises";
import { SITE } from "../public-site";

type Metric = {
  keys?: string[];
  clicks: number;
  impressions: number;
  position: number;
};
type Summary = {
  path: string;
  clicks: number;
  impressions: number;
  positionSum: number;
};
const oauth = "https://oauth2.googleapis.com/token",
  scope = "https://www.googleapis.com/auth/webmasters.readonly";
async function accessToken(config: string) {
  const creds = JSON.parse(config);
  if (
    typeof creds.client_email !== "string" ||
    !creds.client_email.endsWith(".gserviceaccount.com") ||
    typeof creds.private_key !== "string"
  )
    throw Error("credential");
  const now = Math.floor(Date.now() / 1000);
  const part = (x: unknown) =>
    Buffer.from(JSON.stringify(x)).toString("base64url");
  const signed =
    part({ alg: "RS256", typ: "JWT" }) +
    "." +
    part({
      iss: creds.client_email,
      scope,
      aud: oauth,
      iat: now,
      exp: now + 1800,
    });
  const signature = createSign("RSA-SHA256")
    .update(signed)
    .sign(creds.private_key, "base64url");
  const res = await fetch(oauth, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: signed + "." + signature,
    }),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw Error("credential");
  const body = await res.json();
  if (typeof body.access_token !== "string") throw Error("credential");
  return body.access_token;
}
export function collectSearchRows(
  rows: Metric[],
  dimensions: "pages" | "queries",
  paths: Set<string>,
  keywords: Map<string, string>,
  group: (path: string) => string,
) {
  const totals = new Map<string, Summary>();
  const byQuery = new Map<string, Map<string, number>>();
  for (const row of rows) {
    if (
      !row.keys ||
      !row.keys[0] ||
      ![row.clicks, row.impressions, row.position].every(Number.isFinite) ||
      row.impressions <= 0
    )
      continue;
    const url = URL.canParse(row.keys[0]) ? new URL(row.keys[0]) : null;
    if (
      !url ||
      url.origin !== SITE ||
      url.search ||
      url.hash ||
      !paths.has(url.pathname)
    )
      continue;
    if (dimensions === "queries") {
      const matched = keywords.get((row.keys[1] ?? "").trim().toLowerCase());
      if (!matched) continue;
      const hits = byQuery.get(matched) ?? new Map<string, number>();
      hits.set(url.pathname, (hits.get(url.pathname) ?? 0) + row.impressions);
      byQuery.set(matched, hits);
      continue;
    }
    const map = group(url.pathname),
      sum = totals.get(map) ?? {
        path: map,
        clicks: 0,
        impressions: 0,
        positionSum: 0,
      };
    sum.clicks += row.clicks;
    sum.impressions += row.impressions;
    sum.positionSum += row.position * row.impressions;
    totals.set(map, sum);
  }
  return {
    totals: [...totals.values()],
    multiple: [...byQuery]
      .filter(([, paths]) => paths.size > 1)
      .map(([keyword, paths]) => ({
        keyword,
        paths: [...paths].sort((a, b) => b[1] - a[1]).slice(0, 5),
      })),
  };
}
// Summaries use only returned provider rows, never the SEO research estimates.
export function searchGrowthRows(rows: Metric[], paths: Set<string>, byQuery: boolean) {
  const grouped = new Map<string, Summary>();
  for (const row of rows) {
    if (!row.keys?.[0] || ![row.clicks,row.impressions,row.position].every(Number.isFinite) || row.impressions<=0) continue;
    const url = URL.canParse(row.keys[0]) ? new URL(row.keys[0]) : null;
    if (!url || url.origin!==SITE || url.search || url.hash || !paths.has(url.pathname)) continue;
    const key=byQuery ? (row.keys[1]??"").trim() : url.pathname;
    // Don't surface obvious email or long phone-number strings in the dashboard.
    if (!key || (byQuery && (/@|\d{8,}/u.test(key)))) continue;
    const s=grouped.get(key)??{path:key,clicks:0,impressions:0,positionSum:0};
    s.clicks+=row.clicks; s.impressions+=row.impressions; s.positionSum+=row.position*row.impressions;
    grouped.set(key,s);
  }
  return [...grouped.values()].map(s=>({
    name:s.path, clicks:s.clicks, impressions:s.impressions,
    ctr:100*s.clicks/s.impressions, position:s.positionSum/s.impressions,
  })).sort((a,b)=>b.impressions-a.impressions);
}
export async function searchConsole(
  paths: Set<string>,
  group: (path: string) => string,
  samplePath?: string,
) {
  const config = process.env.KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT;
  if (!config) return { status: "unconfigured" } as const;
  try {
    const prop =
      process.env.KITA_SEARCH_CONSOLE_PROPERTY || "sc-domain:kitaalef.com";
    if (![SITE + "/", "sc-domain:kitaalef.com"].includes(prop))
      throw Error("property");
    const token = await accessToken(config),
      api =
        "https://www.googleapis.com/webmasters/v3/sites/" +
        encodeURIComponent(prop);
    const end = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10),
      start = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const headers = {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    };
    async function query(dimensions: string[]) {
      const res = await fetch(api + "/searchAnalytics/query", {
        method: "POST",
        headers,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          startDate: start,
          endDate: end,
          dimensions,
          rowLimit: 25000,
          dataState: "final",
          type: "web",
        }),
      });
      if (!res.ok) throw Error("property");
      return (await res.json()).rows ?? [];
    }
    const [pages, terms, sitemaps, termsFile] = await Promise.all([
      query(["page"]),
      query(["page", "query"]),
      fetch(api + "/sitemaps", {
        headers,
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }),
      readFile("content/seo/keyword-research.jsonl", "utf8"),
    ]);
    if (!sitemaps.ok) throw Error("property");
    const inventory = new Map<string, string>();
    for (const line of termsFile.trim().split("\n")) {
      const row = JSON.parse(line);
      for (const q of [row.primary, ...row.variants])
        inventory.set(q.trim().toLowerCase(), row.id);
    }
    const { totals } = collectSearchRows(
        pages,
        "pages",
        paths,
        inventory,
        group,
      ),
      { multiple } = collectSearchRows(
        terms,
        "queries",
        paths,
        inventory,
        group,
      );
    const received = (await sitemaps.json()).sitemap ?? [];
    const maps = received
      .filter(
        (s: { path: string }) =>
          s.path === SITE + "/sitemap.xml" ||
          s.path?.startsWith(SITE + "/sitemaps/"),
      )
      .map(
        (s: {
          path: string;
          lastDownloaded?: string;
          errors?: string;
          warnings?: string;
        }) => ({
          path: s.path,
          lastRead: s.lastDownloaded,
          errors: s.errors ?? "0",
          warnings: s.warnings ?? "0",
        }),
      );
    let inspection:
      | {
          path: string;
          map: string;
          verdict: string;
          coverage: string;
          lastCrawl?: string;
        }
      | undefined;
    if (samplePath && paths.has(samplePath)) {
      const response = await fetch(
        "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect",
        {
          method: "POST",
          headers,
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            inspectionUrl: SITE + samplePath,
            siteUrl: prop,
            languageCode: "he-IL",
          }),
        },
      );
      const result = response.ok
        ? (await response.json()).inspectionResult?.indexStatusResult
        : undefined;
      inspection = {
        path: samplePath,
        map: group(samplePath),
        verdict: result?.verdict ?? "UNAVAILABLE",
        coverage: result?.coverageState ?? "",
        lastCrawl: result?.lastCrawlTime,
      };
    }
    return {
      status: "available",
      topPages: searchGrowthRows(pages, paths, false).slice(0, 50),
      topQueries: searchGrowthRows(terms, paths, true).slice(0, 50),
      opportunities: searchGrowthRows(pages, paths, false).filter(r=>r.impressions>=20 && r.position>=4 && r.position<=20).slice(0,20),
      totals,
      multiple,
      maps,
      start,
      end,
      inspection,
    } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}

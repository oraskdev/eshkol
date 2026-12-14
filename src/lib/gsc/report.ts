import "server-only";
import { pageCtrChanges } from "./page-ctr";
import { SITE } from "../public-site";
import { gscConfig } from "./config";
import { GscError, inspectUrl, listSitemaps, searchAnalytics, type ApiRow, type ApiSitemap, type Fetcher, type Inspection } from "./client";
import { findOpportunities, rankedRow, type Opportunity, type Row } from "./opportunities";

// Cached Search Console data for the admin report. Raw Google rows are kept in memory for an hour
// (quota-friendly, fast page loads); everything shown is derived from them per request.

const DAY = 86_400_000;
const TTL = 60 * 60_000;
const ERROR_TTL = 5 * 60_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export type Window = { start: string; end: string };
/** Data lags ~2–3 days: the current window ends today−3 and spans 28 days; the previous is the 28 days before. */
export function gscWindows(now = Date.now()): { current: Window; previous: Window } {
  const end = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate()) - 3 * DAY;
  const start = end - 27 * DAY, prevEnd = start - DAY, prevStart = prevEnd - 27 * DAY;
  return { current: { start: iso(start), end: iso(end) }, previous: { start: iso(prevStart), end: iso(prevEnd) } };
}

type Raw = {
  fetchedAt: number;
  windows: { current: Window; previous: Window };
  totals: ApiRow | null;
  previousTotals: ApiRow | null;
  daily: ApiRow[];
  queries: ApiRow[];
  pages: ApiRow[];
  previousPages: ApiRow[];
  /** dimensions [page, query] — keys[0] is the page URL, keys[1] the query. */
  pageQuery: ApiRow[];
  sitemaps: ApiSitemap[];
  sitemapError?: string;
};
export type GscData =
  | { status: "unconfigured" }
  | { status: "invalid" }
  | { status: "error"; message: string; fetchedAt: number }
  | ({ status: "ok"; siteUrl: string } & Raw);

let cache: { key: string; at: number; ttl: number; value: Promise<GscData> } | null = null;
export const invalidateGscCache = () => {
  cache = null;
};

async function fetchRaw(auth: Parameters<typeof searchAnalytics>[0], fetcher: Fetcher, now: number): Promise<GscData> {
  const windows = gscWindows(now);
  const q = (w: Window, dimensions: string[], rowLimit = 1000) => searchAnalytics(auth, { startDate: w.start, endDate: w.end, dimensions, rowLimit }, fetcher);
  try {
    const [totals, previousTotals, daily, queries, pages, previousPages, pageQuery, sitemaps] = await Promise.all([
      q(windows.current, []),
      q(windows.previous, []),
      q(windows.current, ["date"], 100),
      q(windows.current, ["query"], 1000),
      q(windows.current, ["page"], 5000),
      q(windows.previous, ["page"], 5000),
      q(windows.current, ["page", "query"], 25000),
      listSitemaps(auth, fetcher).then(
        (list) => ({ list, error: undefined }),
        (e: unknown) => ({ list: [] as ApiSitemap[], error: e instanceof GscError ? e.message : "שגיאה בקריאת מפות האתר" }),
      ),
    ]);
    return {
      status: "ok",
      siteUrl: auth.siteUrl,
      fetchedAt: now,
      windows,
      totals: totals[0] ?? null,
      previousTotals: previousTotals[0] ?? null,
      daily: [...daily].sort((a, b) => String(a.keys?.[0]).localeCompare(String(b.keys?.[0]))),
      queries,
      pages,
      previousPages,
      pageQuery,
      sitemaps: sitemaps.list,
      sitemapError: sitemaps.error,
    };
  } catch (error) {
    return { status: "error", message: error instanceof GscError ? error.message : "שגיאה לא צפויה בקריאת Search Console", fetchedAt: now };
  }
}

/** Never throws. Without credentials it returns { status: "unconfigured" } and makes no network call. */
export async function getGscData(options: { fetcher?: Fetcher; now?: number; force?: boolean } = {}): Promise<GscData> {
  const config = gscConfig();
  if (config.status !== "ok") return { status: config.status };
  const now = options.now ?? Date.now();
  const key = config.siteUrl + " " + config.account.client_email;
  if (!options.force && cache && cache.key === key && now - cache.at < cache.ttl) return cache.value;
  const value = fetchRaw(config, options.fetcher ?? fetch, now);
  cache = { key, at: now, ttl: TTL, value };
  const result = await value;
  if (result.status !== "ok" && cache?.value === value) cache.ttl = ERROR_TTL;
  return result;
}

export type Totals = { clicks: number; impressions: number; ctr: number; position: number };
export type TableRow = Totals & { name: string };
const totalsOf = (r: ApiRow | null | undefined): Totals => {
  const clicks = r?.clicks ?? 0, impressions = r?.impressions ?? 0;
  return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: r?.position ?? 0 };
};
// Don't surface obvious email addresses or long phone/ID-number strings typed into Google.
export const privateQuery = (q: string) => !q.trim() || /@|\d{8,}/u.test(q);
/** Public page path for a Google page URL on this site, or null for foreign/querystring/unknown URLs. */
export function publicPath(url: string | undefined, paths?: Set<string>): string | null {
  const u = url && URL.canParse(url) ? new URL(url) : null;
  if (!u || u.origin !== SITE || u.search || u.hash) return null;
  if (paths && !paths.has(u.pathname)) return null;
  return u.pathname;
}
const byClicks = (a: TableRow, b: TableRow) => b.clicks - a.clicks || b.impressions - a.impressions;

export function summarizeGsc(data: Extract<GscData, { status: "ok" }>, paths?: Set<string>, limit = 25) {
  const pageRow = (r: ApiRow): Row | null => {
    const page = publicPath(r.keys?.[0], paths);
    return page ? { page, clicks: r.clicks, impressions: r.impressions, position: r.position } : null;
  };
  const pages = data.pages.map(pageRow).filter((r): r is Row => !!r);
  const previousPages = data.previousPages.map(pageRow).filter((r): r is Row => !!r);
  const queryPage = data.pageQuery
    .map((r) => {
      const page = publicPath(r.keys?.[0], paths), query = (r.keys?.[1] ?? "").trim();
      return page && !privateQuery(query) ? { page, query, clicks: r.clicks, impressions: r.impressions, position: r.position } : null;
    })
    .filter((r): r is Required<Row> => !!r);
  const current = totalsOf(data.totals), previous = totalsOf(data.previousTotals);
  const observedPages = new Set(pages.map(row => row.page));
  const opportunities: Opportunity[] = findOpportunities({ queryPage, pages, previousPages, totalImpressions: current.impressions });
  return {
    current,
    previous,
    daily: data.daily.map((r) => ({ date: String(r.keys?.[0] ?? ""), ...totalsOf(r) })),
    topQueries: data.queries
      .filter((r) => !privateQuery(r.keys?.[0] ?? ""))
      .map((r) => ({ name: (r.keys?.[0] ?? "").trim(), ...totalsOf(r) }))
      .sort(byClicks)
      .slice(0, limit),
    pageCtr: pageCtrChanges(pages, previousPages),
    topPages: pages.map((r) => ({ name: r.page!, ...totalsOf(r) })).sort(byClicks).slice(0, limit),
    opportunityCoverage: {
      queryPageRows: queryPage.length,
      unrankedRows: queryPage.filter(row => !rankedRow(row)).length,
      previousPages: previousPages.length,
      unmatchedPages: previousPages.filter(row => !observedPages.has(row.page)).length,
    },
    opportunities,
  };
}

const inspections = new Map<string, { at: number; value: Inspection | { error: string } }>();
/** On-demand URL inspection (quota 2000/day): cached per URL for an hour. Callers pass only known public paths. */
export async function inspectPublicPath(path: string, fetcher: Fetcher = fetch, now = Date.now()): Promise<Inspection | { error: string } | null> {
  const config = gscConfig();
  if (config.status !== "ok" || !path.startsWith("/")) return null;
  const hit = inspections.get(path);
  if (hit && now - hit.at < TTL) return hit.value;
  let value: Inspection | { error: string };
  try {
    value = await inspectUrl(config, SITE + path, fetcher);
  } catch (error) {
    value = { error: error instanceof GscError ? error.message : "הבדיקה נכשלה" };
  }
  if (inspections.size > 200) inspections.clear();
  inspections.set(path, { at: now, value });
  return value;
}

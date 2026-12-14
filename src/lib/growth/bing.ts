import "server-only";

type Row = {
  Date: string;
  Clicks?: number;
  Impressions?: number;
  CrawledPages?: number;
  InIndex?: number;
  CrawlErrors?: number;
};
type Report = { status: "available" | "unavailable"; rows: Row[] };
type Result =
  | { status: "unconfigured" }
  | { status: "configured"; at: string; traffic: Report; crawl: Report };

let cache: { at: number; data: Promise<Result> } | undefined;

async function read(method: string, key: string): Promise<Report> {
  const url = new URL("https://ssl.bing.com/webmaster/api.svc/json/" + method);
  url.search = new URLSearchParams({ siteUrl: "https://kitaalef.com/", apikey: key }).toString();
  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return { status: "unavailable", rows: [] };
    const body = await response.json();
    if (!Array.isArray(body?.d)) return { status: "unavailable", rows: [] };
    const rows: Row[] = [];
    for (const item of body.d) {
      if (typeof item?.Date !== "string") return { status: "unavailable", rows: [] };
      const match = /^\/Date\((\d+)(?:[+-]\d+)?\)\/$/.exec(item.Date);
      const date = new Date(match ? Number(match[1]) : item.Date);
      if (!Number.isFinite(date.getTime())) return { status: "unavailable", rows: [] };
      const row: Row = { Date: date.toISOString().slice(0, 10) };
      for (const field of ["Clicks", "Impressions", "CrawledPages", "InIndex", "CrawlErrors"] as const) {
        if (Number.isSafeInteger(item[field]) && item[field] >= 0) row[field] = item[field];
      }
      rows.push(row);
    }
    return { status: "available", rows };
  } catch {
    return { status: "unavailable", rows: [] };
  }
}

export function bingMetrics(): Promise<Result> {
  const key = process.env.BING_WEBMASTER_API_KEY;
  if (!key) return Promise.resolve({ status: "unconfigured" });
  const at = Date.now();
  if (cache && at - cache.at < 15 * 60_000) return cache.data;
  const data = Promise.all([read("GetRankAndTrafficStats", key), read("GetCrawlStats", key)])
    .then(([traffic, crawl]): Result => ({
      status: "configured", at: new Date(at).toISOString(), traffic, crawl,
    }));
  cache = { at, data };
  return data;
}

// A traffic observation is usable for CTR only if both counters were reported
// together. Do not join partial rows or multiply a day's weight on replay.
export function bingTrafficSummary(rows: readonly Row[], first: string, last: string) {
  const unique = new Map<string, Row>();
  const conflicts = new Set<string>();
  for (const row of rows) {
    if (row.Date < first || row.Date > last) continue;
    const previous = unique.get(row.Date);
    if (previous && (row.Clicks !== previous.Clicks || row.Impressions !== previous.Impressions)) {
      conflicts.add(row.Date);
    }
    unique.set(row.Date, row);
  }

  const observations = [...unique.values()]
    .filter(row => !conflicts.has(row.Date))
    .sort((a, b) => b.Date.localeCompare(a.Date));
  let clicks = 0, impressions = 0, paired = 0;
  for (const row of observations) {
    if (row.Clicks === undefined || row.Impressions === undefined) continue;
    clicks += row.Clicks;
    impressions += row.Impressions;
    paired++;
  }
  const safe = Number.isSafeInteger(clicks) && Number.isSafeInteger(impressions);
  return {
    observations, paired, conflicts: conflicts.size, incomplete: observations.length - paired,
    totals: paired && safe ? {
      clicks, impressions, ctr: impressions > 0 ? clicks / impressions : null,
    } : null,
  };
}

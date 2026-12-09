import "server-only";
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
/** Registered research phrases → keyword id. Only these contribute to the query-overlap report. */
export async function keywordInventory(): Promise<Map<string, string>> {
  const inventory = new Map<string, string>();
  try {
    const file = await readFile("content/seo/keyword-research.jsonl", "utf8");
    for (const line of file.trim().split("\n")) {
      const row = JSON.parse(line);
      for (const q of [row.primary, ...(row.variants ?? [])])
        if (typeof q === "string") inventory.set(q.trim().toLowerCase(), row.id);
    }
  } catch {
    // Missing or malformed research file: the overlap section is simply empty.
  }
  return inventory;
}

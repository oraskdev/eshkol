import type { Row } from "./opportunities";

// Each 28-day page request groups by page only. A duplicate key would
// make the paired rate ambiguous. Keep neither observation in that case.
export function uniquePages(rows: Row[]) {
  const pages = new Map<string, Row | null>();
  for (const row of rows) {
    if (!row.page) continue;
    const valid = Number.isSafeInteger(row.impressions) && row.impressions > 0 &&
      Number.isSafeInteger(row.clicks) && row.clicks >= 0 && row.clicks <= row.impressions;
    pages.set(row.page, valid && !pages.has(row.page) ? row : null);
  }
  return pages;
}

export function pageCtrChanges(pages: Row[], previousPages: Row[]) {
  const current = uniquePages(pages);
  const previous = uniquePages(previousPages);
  let comparable = 0;
  const declines = [];
  for (const [page, now] of current) {
    const before = previous.get(page);
    if (!now || !before) continue;
    comparable++;
    const extraImpressions = now.impressions - before.impressions;
    const drop = 100 * (before.clicks / before.impressions - now.clicks / now.impressions);
    if (extraImpressions <= 0 || drop <= 0) continue;
    declines.push({ page, now, before, extraImpressions, drop });
  }
  declines.sort((a, b) => b.extraImpressions - a.extraImpressions || b.drop - a.drop || a.page.localeCompare(b.page));
  return { comparable, count: declines.length, rows: declines.slice(0, 6) };
}

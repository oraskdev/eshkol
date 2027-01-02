import { searchCalendar, type Window } from "./calendar";
import type { ApiRow } from "./client";
import { uniquePages } from "./page-ctr";
import type { Row } from "./opportunities";

// Use the property's daily rows. Adding page rows would double-count some searches.
// A missing or duplicated date invalidates its week, never an observed zero.
export function searchWeeks(window: Window, daily: ApiRow[]) {
  const days = searchCalendar(window, daily.map(r => ({
    date: r.keys?.[0] ?? "", impressions: r.impressions, clicks: r.clicks,
    position: r.position, ctr: 0,
  })));
  const weeks = [];
  for (let i = 0; i + 7 <= days.length; i += 7) {
    const week = days.slice(i, i + 7);
    let count = 0, impressions = 0, clicks = 0, weighted = 0;
    for (const { reading: r } of week) {
      if (!r || r.clicks > r.impressions) continue;
      count++;
      impressions += r.impressions;
      clicks += r.clicks;
      if (r.impressions) {
        weighted += Number.isFinite(r.position) && r.position >= 1 ? r.impressions * r.position : NaN;
      }
    }
    weeks.push({
      start: week[0].date, end: week[6].date, count,
      totals: count === 7 ? {
        impressions, clicks,
        ctr: impressions ? clicks / impressions : 0,
        position: impressions && Number.isFinite(weighted) ? weighted / impressions : 0,
      } : null,
    });
  }
  return weeks;
}

export function lostImpressions(pages: Row[], previousPages: Row[]) {
  const previous = uniquePages(previousPages);
  const current = uniquePages(pages);
  const losses = [];
  let paired = 0;
  for (const [page, before] of previous) {
    const now = current.get(page);
    if (!before || !now) continue;
    paired++;
    const lost = before.impressions - now.impressions;
    if (lost > 0) losses.push({ page, before, now, lost });
  }
  losses.sort((a, b) => b.lost - a.lost || a.page.localeCompare(b.page));
  return { paired, count: losses.length, rows: losses.slice(0, 6) };
}

import { measurementWindow } from "./measurement-window";
import { ga4EndDay, type GaDay } from "./ga4";
import type { trafficDays } from "./traffic-days";

// Use only already-disclosed data. In particular, never subtract visible
// dates from a property total to recover the count on a hidden day.
export function pairedViews(
  days: GaDay[],
  local: ReturnType<typeof trafficDays>["days"],
  checkedAt: string,
  zone?: string,
) {
  const byDate = new Map(local.map(day => [day.day, day]));
  const gaps: { date: string; google: number; site: number; delta: number }[] = [];
  const result = { included: 0, google: 0, site: 0, hidden: 0, missing: 0, open: 0, unknown: 0, shifted: 0, example: "" };
  for (const day of days) {
    const site = byDate.get(day.date);
    const boundary = ga4EndDay(day.date, checkedAt, zone);
    if (boundary === "unknown") result.unknown++;
    else if (boundary !== "closed" || site?.partial) result.open++;
    else if (day.state === "suppressed" || site?.status === "suppressed") result.hidden++;
    else if (day.state !== "visible" || site?.status !== "visible" || site.views === null) result.missing++;
    else {
      // Matching labels can cover different hours, including on DST transition days.
      const window = measurementWindow(day.date, zone);
      if (!window) { result.unknown++; continue; }
      if (!window.same) {
        result.shifted++;
        result.example ||= day.date;
        continue;
      }
      result.included++;
      result.google += day.counts.views;
      result.site += site.views;
      const delta = day.counts.views - site.views;
      if (delta !== 0) gaps.push({ date: day.date, google: day.counts.views, site: site.views, delta });
    }
  }
  // Opposite differences can cancel in the range totals. Rank visible pairs only.
  gaps.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta) || b.date.localeCompare(a.date));
  return { ...result, different: gaps.length, largest: gaps.slice(0, 3) };
}

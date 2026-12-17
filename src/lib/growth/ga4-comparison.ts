import { ga4EndDay, type GaDay } from "./ga4";

// Compare calendar labels in the property zone. A gap in the report must
// never move either endpoint to the nearest visible date.
export function ga4Comparison(days: GaDay[], checkedAt: string, zone?: string) {
  const byDate = new Map(days.map(day => [day.date, day]));
  const date = days.map(day => day.date)
    .filter(date => ga4EndDay(date, checkedAt, zone) === "closed").sort().at(-1);
  if (!date) return null;
  const current = byDate.get(date)!;
  const comparisons = [1, 7].map(offset => {
    const previousDate = new Date(Date.parse(date + "T00:00:00Z") - offset * 86400000).toISOString().slice(0, 10);
    const previous = byDate.get(previousDate);
    const reason = !previous ? "outside"
      : current.state === "suppressed" || previous.state === "suppressed" ? "suppressed"
      : current.state !== "visible" || previous.state !== "visible" ? "missing" : null;
    if (current.state !== "visible" || previous?.state !== "visible") {
      return { previousDate, offset, reason, change: null, views: null };
    }
    const delta = (before: number, after: number) => ({ before, after, difference: after - before });
    return {
      previousDate, offset, reason,
      change: delta(previous.counts.activeUsers, current.counts.activeUsers),
      views: delta(previous.counts.views, current.counts.views),
    };
  });
  return { date, comparisons };
}

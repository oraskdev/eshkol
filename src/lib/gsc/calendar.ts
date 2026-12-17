import type { Totals } from "./report";

// Search Analytics dates are Pacific calendar labels. Only the conversion of
// the instant needs a time zone. Subtracting 24h from a local midnight can
// skip a date across daylight saving changes.
const pacific = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
});
export const searchDay = (now: number) => pacific.format(now);
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export type Window = { start: string; end: string };

export function gscWindows(now = Date.now()) {
  const end = Date.parse(searchDay(now)) - 3 * DAY;
  return {
    current: { start: iso(end - 27 * DAY), end: iso(end) },
    previous: { start: iso(end - 55 * DAY), end: iso(end - 28 * DAY) },
  };
}

// Missing or ambiguous rows leave a gap. A measured zero remains a reading.
// Property totals always come from the ungrouped report.
export function searchCalendar(window: Window, rows: (Totals & { date: string })[]) {
  const dates = new Map<string, Totals | null>();
  for (const row of rows) {
    const valid = [row.clicks, row.impressions].every(n => Number.isSafeInteger(n) && n >= 0);
    dates.set(row.date, valid && !dates.has(row.date) ? row : null);
  }
  const days = [];
  for (let t = Date.parse(window.start); t <= Date.parse(window.end); t += DAY) {
    const date = iso(t);
    days.push({ date, reading: dates.get(date) ?? null });
  }
  return days;
}

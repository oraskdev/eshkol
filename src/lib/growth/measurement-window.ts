// Translate a property calendar date to UTC. Compute each edge separately:
// some reporting days are shorter or longer than 24 hours, or skip midnight.
// All inputs are calendar labels, never visitor records or event timestamps.
export function measurementWindow(date: string, timeZone?: string) {
  if (!timeZone || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const minute = 60_000;
  const start = Date.parse(date + "T00:00:00Z") / minute;
  const end = start + 1440;
  const iso = (m: number) => new Date(m * minute).toISOString();
  if (!Number.isFinite(start) || iso(start).slice(0, 10) !== date) return null;
  try {
    const format = new Intl.DateTimeFormat("sv-SE", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    });
    const local = (m: number) => format.format(m * minute);
    // Find the first UTC minute whose local date reaches each boundary.
    function boundary(target: string) {
      let lo = start - 1440, hi = end + 1440;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (local(mid) < target) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    }
    const from = boundary(date), until = boundary(iso(end).slice(0, 10));
    if (local(from) !== date || local(until - 1) !== date || until <= from) return null;
    return {
      site: [iso(start), iso(end)] as const,
      google: [iso(from), iso(until)] as const,
      same: start === from && end === until,
      overlapMinutes: Math.max(0, Math.min(end, until) - Math.max(start, from)),
      propertyMinutes: until - from,
    };
  } catch {
    return null;
  }
}

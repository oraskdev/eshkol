import type { growthPeriod } from "./period";

type DailyCount = { day: string; views: number; visitors: number };

export function trafficDays(period: ReturnType<typeof growthPeriod>, counts: DailyCount[]) {
  const observed = new Map(counts.map(row => [row.day, row]));
  const days = Array.from({ length: period.days }, (_, i) => {
    const start = +period.since + i * 86400000;
    const day = new Date(start).toISOString().slice(0, 10);
    const partial = start + 86400000 > +period.until;
    const row = observed.get(day);
    const visible = row && row.visitors >= 5;
    return {
      day, partial,
      status: !row ? "missing" : visible ? "visible" : "suppressed",
      views: visible ? row.views : null,
      visitors: visible ? row.visitors : null,
    };
  });
  const closed = days.filter(d => !d.partial && d.views !== null);
  const maximum = Math.max(0, ...closed.map(d => d.views!));
  return {
    days,
    scale: Math.max(1, ...days.map(d => d.views ?? 0)),
    peaks: closed.length >= 2 ? closed.filter(d => d.views === maximum) : [],
  };
}

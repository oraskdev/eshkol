type Snapshot = {
  date: string;
  totalUrls: number;
  inspected: number;
  indexed: number;
  updatedAt: Date;
};

// These are inventory snapshots of the last known inspection per URL. They
// are independent of a visitor date filter and are never added across dates.
export function indexingTrend(rows: Snapshot[], now: Date) {
  const today = now.toISOString().slice(0, 10);
  const valid = rows.filter(row => {
    const { date, totalUrls, inspected, indexed, updatedAt } = row;
    const day = new Date(date + "T00:00:00Z");
    return Number.isFinite(+day) && day.toISOString().slice(0, 10) === date &&
      date <= today && day <= updatedAt && updatedAt <= now &&
      [totalUrls, inspected, indexed].every(Number.isSafeInteger) &&
      totalUrls > 0 && totalUrls >= inspected && inspected >= indexed && indexed >= 0;
  }).sort((a, b) => b.date.localeCompare(a.date));
  if (!valid.length) return null;
  const last = valid[0];
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.parse(last.date) - i * 86400000).toISOString().slice(0, 10);
    const row = valid.find(s => s.date === date);
    return {
      date,
      counts: row ? {
        ...row,
        uninspected: row.totalUrls - row.inspected,
        indexed: row.inspected ? row.indexed : null,
      } : null,
    };
  });
  return { days, updatedAt: last.updatedAt, stale: +now - +last.updatedAt >= 48 * 3600000 };
}

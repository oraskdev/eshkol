import { SECTIONS, SECTION_LABEL, STATE_INFO, STATE_KEYS } from "../seo/autopilot";

type Snapshot = {
  bySection?: unknown;
  byState?: unknown;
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
  // Compare consecutive snapshots only. A count difference cannot tell us
  // which URLs changed status, or how many inspections ran during that day.
  const prior = days[1].counts;
  const indexed = prior?.indexed != null && last.inspected ? last.indexed - prior.indexed : null;
  const comparison = prior ? {
    totalUrls: last.totalUrls - prior.totalUrls,
    inspected: last.inspected - prior.inspected,
    uninspected: last.totalUrls - last.inspected - prior.uninspected,
    indexed,
    unconfirmed: indexed == null ? null : last.inspected - prior.inspected - indexed,
  } : null;
  return { days, comparison, updatedAt: last.updatedAt, stale: +now - +last.updatedAt >= 48 * 3600000 };
}

// Stored breakdowns can predate the current section taxonomy. Only publish a
// breakdown if it reconciles exactly with the selected day's three totals.

type Totals = Pick<Snapshot, "totalUrls" | "indexed" | "inspected">;
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function validCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export function sectionCoverage(data: unknown, totals: Totals, siteStates?: unknown) {
  if (!record(data) || Object.keys(data).length !== SECTIONS.length) return null;
  const result = [];
  const combined = new Map<string, number>();
  let complete = record(siteStates) && inspectionStates(siteStates, totals) !== null;
  let urls = 0, checked = 0, confirmed = 0;
  for (const section of SECTIONS) {
    const row = data[section];
    if (!record(row)) return null;
    const { total, inspected, indexed } = row;
    if (!validCount(total) || !validCount(inspected) || !validCount(indexed) ||
        inspected > total || indexed > inspected) return null;
    urls += total;
    checked += inspected;
    confirmed += indexed;
    // Check both margins before attributing a Google result to a section.
    const states = inspectionStates(row.states, { totalUrls: total, inspected, indexed });
    if (total && !states) complete = false;
    if (states && record(row.states)) {
      for (const [key, n] of Object.entries(row.states))
        combined.set(key, (combined.get(key) ?? 0) + Number(n));
    }
    if (total) result.push({
      states,
      label: SECTION_LABEL[section], total, inspected, indexed: inspected ? indexed : null,
      pending: total - inspected, unconfirmed: inspected ? inspected - indexed : null,
    });
  }
  if (urls !== totals.totalUrls || checked !== totals.inspected || confirmed !== totals.indexed) return null;
  if (!complete || !record(siteStates) ||
      STATE_KEYS.some(key => (combined.get(key) ?? 0) !== (siteStates[key] ?? 0))) {
    for (const row of result) row.states = null;
  }
  return result.sort((a,b) => (b.unconfirmed ?? -1) - (a.unconfirmed ?? -1) || b.pending - a.pending);
}

export function inspectionStates(data: unknown, totals: Totals) {
  if (!record(data) || Object.keys(data).some(key => !Object.hasOwn(STATE_INFO,key))) return null;
  let sum = 0;
  const rows = [];
  for (const key of STATE_KEYS) {
    if (!Object.hasOwn(data,key)) continue;
    const n = data[key];
    if (!validCount(n)) return null;
    sum += n;
    if (key !== "uninspected" && key !== "indexed" && n > 0) {
      rows.push({label: STATE_INFO[key].label, hint: STATE_INFO[key].hint, count: n});
    }
  }
  if (sum !== totals.totalUrls || (data.indexed ?? 0) !== totals.indexed ||
      (data.uninspected ?? 0) !== totals.totalUrls - totals.inspected) return null;
  return rows.sort((a,b) => b.count - a.count);
}

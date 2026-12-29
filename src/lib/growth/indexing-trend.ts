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
  const comparison = prior ? changeInCounts(last, prior) : null;
  return { days, comparison, updatedAt: last.updatedAt, stale: +now - +last.updatedAt >= 48 * 3600000 };
}

// Stored breakdowns can predate the current section taxonomy. Only publish a
// breakdown if it reconciles exactly with the selected day's three totals.

type Totals = Pick<Snapshot, "totalUrls" | "indexed" | "inspected">;
type Inventory = Omit<Totals, "indexed"> & { indexed: number | null };

function changeInCounts(current: Inventory, previous: Inventory) {
  const totalUrls = current.totalUrls - previous.totalUrls;
  const inspected = current.inspected - previous.inspected;
  const indexed = current.inspected && previous.inspected && current.indexed != null && previous.indexed != null
    ? current.indexed - previous.indexed : null;
  return { totalUrls, inspected, uninspected: totalUrls - inspected,
    indexed, unconfirmed: indexed == null ? null : inspected - indexed };
}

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

// sectionCoverage omits empty sections only after checking the entire taxonomy.
// A missing breakdown must never be interpreted as an empty inventory.
export function sectionChanges(current: Inventory & { bySection?: unknown }, previous: (Inventory & { bySection?: unknown }) | null) {
  if (!previous) return null;
  const read = (day: typeof current) => {
    const rows = sectionCoverage(day.bySection, { ...day, indexed: day.indexed ?? 0 });
    return rows && new Map(rows.map(row => [row.label, {
      totalUrls: row.total, inspected: row.inspected, indexed: row.indexed,
    }]));
  };
  const latest = read(current);
  const earlier = read(previous);
  if (!latest || !earlier) return null;
  const empty = { totalUrls: 0, inspected: 0, indexed: null };
  return SECTIONS.map(key => SECTION_LABEL[key]).flatMap(label => {
    const delta = changeInCounts(latest.get(label) ?? empty, earlier.get(label) ?? empty);
    return Object.values(delta).some(value => value != null && value !== 0) ? [{ label, delta }] : [];
  }).sort((a,b) => b.delta.uninspected - a.delta.uninspected);
}

// A reason may disappear or emerge even when the unconfirmed total is flat.
// Missing keys mean zero only within a fully reconciled breakdown.
export function reasonChanges(days: NonNullable<ReturnType<typeof indexingTrend>>["days"]) {
  const read = (day: typeof days[number] | undefined) => {
    const row = day?.counts;
    if (!row?.inspected || row.indexed == null) return null;
    return inspectionStates(row.byState, { ...row, indexed: row.indexed });
  };
  const current = read(days[0]);
  const previous = read(days[1]);
  if (!current || !previous) return null;
  const labels = new Set([...current, ...previous].map(row => row.label));
  return Array.from(labels).flatMap(label => {
    const now = current.find(row => row.label === label);
    const then = previous.find(row => row.label === label);
    const before = then?.count ?? 0;
    const after = now?.count ?? 0;
    return before === after ? [] : [{ label, before, after, delta: after - before, hint: now?.hint }];
  }).sort((a, b) => b.delta - a.delta);
}

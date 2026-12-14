const DAY = 86_400_000;
type Frequency = "daily" | "weekly";
const iso = (date: Date) => date.toISOString().slice(0, 10);

export function closedWindow(period: Frequency, now: Date, offset = 0) {
  const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const weekly = period === "weekly";
  const days = weekly ? 7 : 1;
  const sinceMonday = (now.getUTCDay() + 6) % 7;
  const end = new Date(midnight - ((weekly ? sinceMonday : 0) + offset * days) * DAY);
  const start = new Date(+end - days * DAY);
  return { key: period + "-" + iso(start), period, start, end };
}

export function reportSchedule(now: Date) {
  return (["daily", "weekly"] as const).map(period => ({
    period,
    windows: Array.from({length: period === "daily" ? 7 : 4}, (_, i) => closedWindow(period, now, i)),
  }));
}

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function amount(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}
function count(value: unknown) {
  return Number.isSafeInteger(value) ? amount(value) : null;
}

type Stored = {key: string; period: string; start: Date; end: Date; collectedAt: Date; metrics: unknown};
export function reportSummary(window: ReturnType<typeof closedWindow>, stored?: Stored) {
  const label = window.period === "weekly"
    ? iso(window.start) + " – " + iso(new Date(+window.end - DAY)) : iso(window.start);
  if (!stored) return { label, state: "missing" } as const;
  if (stored.key !== window.key || stored.period !== window.period ||
      +stored.start !== +window.start || +stored.end !== +window.end || !(stored.collectedAt >= window.end))
    return { label, state: "invalid" } as const;
  const raw = object(stored.metrics);
  const channels = object(raw?.published);
  // The worker groups all published records by channel. An absent group is zero
  // only when the completed report actually contains a channel map.
  const published = (channel: string) => !channels ? null :
    Object.hasOwn(channels, channel) ? count(channels[channel]) : 0;
  const fields = {
    news: published("news"), magazine: published("magazine"),
    cycles: count(raw?.completedNewsCycles), usd: amount(raw?.editorialLedgerUsd),
  };
  const missing = Object.values(fields).filter(v => v === null).length;
  if (missing === 4) return { label, state: "invalid" } as const;
  return { label, state: missing ? "partial" : "complete", ...fields,
    collected: stored.collectedAt.toISOString().slice(0, 16).replace("T", " ") } as const;
}

export const alertNames = {
  "preview-errors": "אירועי כשל תצוגה ביום",
  "ledger-usd": "חיובי עריכה יומיים בדולר",
  "traffic-drop-pct": "ירידת צפיות באחוזים",
  "failed-sources": "מקורות שנכשלו שלוש פעמים",
} as const;

// Never expose raw reasons or percentages from which a small cohort could be inferred.
export function alertSummary(rule: string, reason: string) {
  if (!Object.hasOwn(alertNames, rule)) return null;
  try {
    const raw = object(JSON.parse(reason));
    const threshold = amount(raw?.threshold);
    const observed = amount(raw?.observed);
    const period = raw?.period;
    if (threshold === null || threshold < 1 || observed === null || observed < threshold ||
        typeof period !== "string" || typeof raw?.measuredAt !== "string") return null;
    const at = new Date(raw.measuredAt);
    if (at.toISOString() !== raw.measuredAt ||
        period !== (rule === "failed-sources" ? "current" : iso(new Date(+at - DAY)))) return null;
    return { name: alertNames[rule as keyof typeof alertNames], threshold,
      observed: rule === "traffic-drop-pct" ? null : observed,
      period, measured: at.toISOString().slice(0, 16).replace("T", " ") };
  } catch { return null; }
}

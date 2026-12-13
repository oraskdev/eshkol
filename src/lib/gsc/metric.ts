import type { Totals } from "./report";

type MetricKey = keyof Totals;

function reading(key: MetricKey, row: Totals | null) {
  if (!row || !Number.isFinite(row[key]) || row[key] < 0) return null;
  if ((key === "position" || key === "ctr") && !(row.impressions > 0)) return null;
  if (key === "position" && row.position < 1) return null;
  return row[key];
}

function format(key: MetricKey, n: number) {
  if (key === "ctr") return (100 * n).toFixed(2) + "%";
  if (key === "position") return n.toFixed(1);
  return n.toLocaleString("he-IL");
}

export function searchValue(key: MetricKey, row: Totals | null) {
  const value = reading(key, row);
  return value === null ? "—" : format(key, value);
}

export function searchMetric(key: MetricKey, current: Totals | null, previous: Totals | null) {
  const value = searchValue(key, current);
  const now = reading(key, current);
  const before = reading(key, previous);
  if (now === null) return { value, hint: "אין נתון בטווח הנוכחי" };
  if (before === null) return { value, hint: "אין נתון להשוואה" };

  const prior = "קודם " + format(key, before);
  const diff = now - before;
  if (!diff) return { value, hint: "ללא שינוי · " + prior };
  const improved = key === "position" ? diff < 0 : diff > 0;
  const direction = improved ? "שיפור" : "ירידה";
  const size = Math.abs(diff);
  // Never divide by a zero baseline. CTR is in points and rank is in places.
  const change = key === "ctr" ? (size * 100).toFixed(2) + " נקודות אחוז"
    : key === "position" ? size.toFixed(1) + " מקומות"
    : before === 0 ? format(key, size)
    : (size * 100 / before).toFixed(1) + "%";
  const amount = /^0\.0+\D/.test(change) ? "שינוי קטן" : direction + " של " + change;
  return { value, hint: amount + " · " + prior };
}

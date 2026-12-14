import { accessToken } from "../gsc/client";
import { parseServiceAccount } from "../gsc/config";

import { MIN_DAILY_VISITORS } from "./traffic-days";

type Counts = { activeUsers: number; views: number };
export type GaDay = { date: string } & (
  | { state: "visible"; counts: Counts }
  | { state: "suppressed" | "missing" }
);

type Report = { state: "ok"; totals: (Counts & { sessions: number | null }) | null; daily: GaDay[] | null; timeZone?: string; sampled?: true; thresholded?: true }
  | { state: "api-disabled"; projectNumber?: string }
  | { state: "property" | "credentials" | "permission" | "unavailable" };

function searchAccountJson() {
  return process.env.GSC_SERVICE_ACCOUNT_JSON || process.env.KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT;
}

function analyticsAccount() {
  return parseServiceAccount(process.env.GA4_SERVICE_ACCOUNT_JSON || searchAccountJson());
}

// Only for the server-rendered national admin page. Never project arbitrary input
// or include configuration in a cached report, log or export.
export function googleReportingIdentities() {
  function address(account: ReturnType<typeof parseServiceAccount>) {
    const email = account?.client_email;
    return email && /^[a-z0-9._+-]{1,64}@[a-z0-9-]{1,63}\.iam\.gserviceaccount\.com$/i.test(email) ? email : null;
  }
  const property = process.env.GA4_PROPERTY_ID?.trim();
  return {
    analytics: address(analyticsAccount()),
    search: address(parseServiceAccount(searchAccountJson())),
    property: property && /^\d+$/.test(property) ? property : null,
  };
}

export async function readGa4Report(first: string, last: string): Promise<Report> {
  const property = process.env.GA4_PROPERTY_ID?.trim();
  if (!property || !/^\d+$/.test(property)) return { state: "property" };
  const account = analyticsAccount();
  if (!account) return { state: "credentials" };
  try {
    const token = await accessToken(account, fetch, Date.now(), "https://www.googleapis.com/auth/analytics.readonly");
    const query = {
      dateRanges: [{ startDate: first, endDate: last }],
      metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
    };
    // Ask for the unique period population separately. Daily audiences overlap.
    const result = await fetch("https://analyticsdata.googleapis.com/v1beta/properties/" + property + ":batchRunReports", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ requests: [{ ...query, metrics: [...query.metrics, { name: "sessions" }] }, { ...query, dimensions: [{ name: "date" }] }] }),
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if ([401, 403].includes(result.status)) {
      const body = await result.json().catch(() => null);
      const details = body?.error?.details;
      const disabled = Array.isArray(details) && details.find(detail =>
        detail?.reason === "SERVICE_DISABLED" &&
        (!detail.metadata?.service || detail.metadata.service === "analyticsdata.googleapis.com"));
      if (!disabled) return { state: "permission" };
      const consumer = disabled.metadata?.consumer;
      const project = typeof consumer === "string" && /^projects\/([0-9]+)$/.exec(consumer);
      return project ? { state: "api-disabled", projectNumber: project[1] } : { state: "api-disabled" };
    }
    if (!result.ok) return { state: "unavailable" };
    const { reports } = await result.json();
    if (!Array.isArray(reports) || reports.length !== 2) return { state: "unavailable" };
    const [period, breakdown] = reports;
    const values = period?.rows?.length === 1 && !period.rows[0]?.dimensionValues?.length
      ? period.rows[0]?.metricValues : null;
    if (!Array.isArray(values) || values.length !== 3) return { state: "unavailable" };
    const counts = readCounts(values.slice(0, 2));
    if (!counts) return { state: "unavailable" };
    // A session can span midnight. Only use the direct period metric, never
    // derive sessions from daily visitors or an incomplete series.
    const raw = values[2]?.value;
    const sessions = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : NaN;
    const totals = { ...counts, sessions: Number.isSafeInteger(sessions) &&
      (sessions === 0 || (sessions >= MIN_DAILY_VISITORS && counts.activeUsers >= MIN_DAILY_VISITORS))
      ? sessions : null };
    const zone = period.metadata?.timeZone;
    const daily = breakdown?.metadata?.timeZone && zone !== breakdown.metadata.timeZone
      ? null : dailyCounts(breakdown?.rows, first, last);
    // An exact total minus all visible dates could disclose a small day's traffic.
    const hideTotal = privateCounts(totals) || daily?.some(d => d.state === "suppressed");
    return { state: "ok", totals: hideTotal ? null : totals, daily,
      ...(reports.some(r => r?.metadata?.subjectToThresholding === true) ? { thresholded: true } : {}),
      ...(reports.some(r => Array.isArray(r?.metadata?.samplingMetadatas) && r.metadata.samplingMetadatas.length) ? { sampled: true } : {}),
      timeZone: typeof zone === "string" ? zone : undefined };
  } catch {
    return { state: "unavailable" };
  }
}

// Classify the requested end date at fetch time. A cached result can cross midnight.
export function ga4EndDay(last: string, checkedAt: string, timeZone?: string) {
  if (!timeZone) return "unknown";
  try {
    const local = new Intl.DateTimeFormat("sv-SE", {
      timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date(checkedAt));
    if (last > local) return "future";
    return last === local ? "partial" : "closed";
  } catch {
    return "unknown";
  }
}

function readCounts(values: unknown): Counts | null {
  if (!Array.isArray(values) || values.length !== 2 ||
    !values.every(v => typeof v?.value === "string" && /^\d+$/.test(v.value) && Number.isSafeInteger(Number(v.value)))) return null;
  return { activeUsers: Number(values[0].value), views: Number(values[1].value) };
}

function privateCounts({ activeUsers, views }: Counts) {
  return (activeUsers < MIN_DAILY_VISITORS && (activeUsers > 0 || views > 0)) ||
    (views > 0 && views < MIN_DAILY_VISITORS);
}

function dailyCounts(rows: unknown, first: string, last: string): GaDay[] | null {
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const observed = new Map<string, GaDay>();
  for (const row of rows) {
    const raw = row?.dimensionValues?.[0]?.value;
    const counts = readCounts(row?.metricValues);
    if (!counts || row.dimensionValues?.length !== 1 || typeof raw !== "string" || !/^\d{8}$/.test(raw)) return null;
    const date = raw.slice(0, 4) + "-" + raw.slice(4, 6) + "-" + raw.slice(6);
    if (date < first || date > last || observed.has(date) || !Number.isFinite(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date) return null;
    observed.set(date, privateCounts(counts) ? { date, state: "suppressed" } : { date, state: "visible", counts });
  }
  const days: GaDay[] = [];
  for (let t = Date.parse(first); t <= Date.parse(last); t += 86400000) {
    const date = new Date(t).toISOString().slice(0, 10);
    days.push(observed.get(date) ?? { date, state: "missing" });
  }
  return days;
}

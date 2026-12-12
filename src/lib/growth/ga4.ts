import { accessToken } from "../gsc/client";
import { parseServiceAccount } from "../gsc/config";

type Report = { state: "ok"; activeUsers: number; views: number; timeZone?: string; sampled?: true; thresholded?: true }
  | { state: "api-disabled"; projectNumber?: string }
  | { state: "property" | "credentials" | "permission" | "unavailable" };

export async function readGa4Report(first: string, last: string): Promise<Report> {
  const property = process.env.GA4_PROPERTY_ID?.trim();
  if (!property || !/^\d+$/.test(property)) return { state: "property" };
  const account = parseServiceAccount(process.env.GA4_SERVICE_ACCOUNT_JSON || process.env.GSC_SERVICE_ACCOUNT_JSON || process.env.KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT);
  if (!account) return { state: "credentials" };
  try {
    const token = await accessToken(account, fetch, Date.now(), "https://www.googleapis.com/auth/analytics.readonly");
    const result = await fetch("https://analyticsdata.googleapis.com/v1beta/properties/" + property + ":runReport", {
      method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ dateRanges: [{ startDate: first, endDate: last }],
        metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }] }),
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
    const report = await result.json();
    const values = report.rows?.[0]?.metricValues;
    if (!Array.isArray(values) || values.length !== 2 ||
      !values.every(v => typeof v?.value === "string" && /^\d+$/.test(v.value) && Number.isSafeInteger(Number(v.value)))) {
      return { state: "unavailable" };
    }
    return { state: "ok", activeUsers: Number(values[0].value), views: Number(values[1].value),
      ...(report.metadata?.subjectToThresholding === true ? { thresholded: true } : {}),
      ...(Array.isArray(report.metadata?.samplingMetadatas) && report.metadata.samplingMetadatas.length > 0 ? { sampled: true } : {}),
      timeZone: typeof report.metadata?.timeZone === "string" ? report.metadata.timeZone : undefined };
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

import { unstable_cache } from "next/cache";
import { accessToken } from "../gsc/client";
import { parseServiceAccount } from "../gsc/config";

type Report = { state: "ok"; activeUsers: number; views: number; timeZone?: string }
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
    if ([401, 403].includes(result.status)) return { state: "permission" };
    if (!result.ok) return { state: "unavailable" };
    const report = await result.json();
    const values = report.rows?.[0]?.metricValues;
    if (!Array.isArray(values) || values.length !== 2 ||
      !values.every(v => typeof v?.value === "string" && /^\d+$/.test(v.value) && Number.isSafeInteger(Number(v.value)))) {
      return { state: "unavailable" };
    }
    return { state: "ok", activeUsers: Number(values[0].value), views: Number(values[1].value),
      timeZone: typeof report.metadata?.timeZone === "string" ? report.metadata.timeZone : undefined };
  } catch {
    return { state: "unavailable" };
  }
}

export const ga4Report = unstable_cache(readGa4Report, ["national-ga4-report-v1"], { revalidate: 300 });

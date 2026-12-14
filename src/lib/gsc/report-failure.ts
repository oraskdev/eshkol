// Only carry fixed categories and a validated project number across the
// reporting boundary. Provider messages and activation URLs are untrusted.
export type ReportFailure =
  | { state: "api-disabled"; projectNumber?: string }
  | { state: "credentials" | "quota" | "permission" | "unavailable" };

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

export function reportFailure(status: number, body: unknown, product: "ga4" | "search"): ReportFailure {
  if (status === 429) return { state: "quota" };
  if (status === 401) return { state: "credentials" };
  if (status !== 403) return { state: "unavailable" };
  const error = record(record(body).error);
  const details = Array.isArray(error.details) ? error.details.map(record) : [];
  const legacy = Array.isArray(error.errors) ? error.errors.map(record) : [];
  const services = product === "ga4" ? ["analyticsdata.googleapis.com"] :
    ["searchconsole.googleapis.com", "webmasters.googleapis.com"];
  const reasons = [...details, ...legacy].filter(item => {
    const service = record(item.metadata).service;
    return service === undefined || services.some(s => s === service);
  });
  const disabled = reasons.find(r => r.reason === "SERVICE_DISABLED" || r.reason === "accessNotConfigured");
  if (disabled) {
    const consumer = record(disabled.metadata).consumer;
    const project = typeof consumer === "string" && /^projects\/([0-9]{1,20})$/.exec(consumer);
    return project ? { state: "api-disabled", projectNumber: project[1] } : { state: "api-disabled" };
  }
  if (error.status === "RESOURCE_EXHAUSTED" || reasons.some(r =>
    ["QUOTA_EXCEEDED", "RATE_LIMIT_EXCEEDED", "dailyLimitExceeded", "quotaExceeded", "userRateLimitExceeded",
      "rateLimitExceeded"].some(code => code === r.reason))) return { state: "quota" };
  return { state: "permission" };
}

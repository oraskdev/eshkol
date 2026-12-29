/**
 * Pure rules for the shared AI provider circuit breaker (unit tested).
 * Every editorial track and process reads one ProviderCircuit row, so a
 * provider outage pauses all of them together and only ONE request probes
 * the provider when the wait is over.
 */
export type FailureCategory = "quota" | "auth" | "rate" | "transient";

/** Categories that only the owner can fix (adding credit, rotating a key). */
export const NEEDS_OWNER: readonly FailureCategory[] = ["quota", "auth"];

const QUOTA_CODES = new Set(["insufficient_quota", "credit_balance_exhausted", "billing_hard_limit_reached", "billing_not_active", "access_terminated"]);

/** Keep only a short machine code from a provider error body. Never the message text. */
export function sanitizeProviderCode(body: unknown): string | null {
  const e = body && typeof body === "object" ? (body as { error?: { type?: unknown; code?: unknown } | string }).error : null;
  if (!e) return null;
  // xAI reports a blocked balance as a plain sentence. Keep only the matching machine code.
  if (typeof e === "string") return /credits?\b|spending limit/i.test(e) ? "credit_balance_exhausted" : null;
  const clean = (v: unknown) => (typeof v === "string" ? v.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 40) : "");
  const parts = [clean(e.type), clean(e.code)].filter(Boolean);
  return parts.length ? parts.join("/") : null;
}

/** Map an HTTP status (+ sanitized code) to a breaker category, or null if the breaker should not trip. */
export function classifyFailure(status: number | "transport", code: string | null): FailureCategory | null {
  if (status === "transport") return "transient";
  const noCredit = !!code && code.split("/").some((p) => QUOTA_CODES.has(p));
  if (status === 429) return noCredit ? "quota" : "rate";
  if ((status === 402 || status === 403) && noCredit) return "quota";
  if (status === 401 || status === 403) return "auth";
  if (status >= 500) return "transient";
  return null; // 400/404 etc. are request problems, not provider availability
}

/** Retry-After in ms (seconds or HTTP date), bounded to 24h. */
export function retryAfterMs(header: string | null, now = Date.now()): number | null {
  if (!header) return null;
  const s = Number(header);
  if (Number.isFinite(s) && s >= 0) return Math.min(s * 1000, 86_400_000);
  const t = Date.parse(header);
  return Number.isFinite(t) ? Math.max(0, Math.min(t - now, 86_400_000)) : null;
}

const POLICY: Record<FailureCategory, { base: number; cap: number }> = {
  // Refused quota requests are not billed, but there is no point probing often:
  // 30 min, doubling to at most 6 h, until the owner adds credit.
  quota: { base: 30 * 60_000, cap: 6 * 3_600_000 },
  auth: { base: 60 * 60_000, cap: 6 * 3_600_000 },
  rate: { base: 30_000, cap: 15 * 60_000 },
  transient: { base: 30_000, cap: 10 * 60_000 },
};

/**
 * Exponential backoff with ±15% jitter. `failures` = consecutive failures
 * INCLUDING this one. A provider Retry-After is honoured as a minimum.
 */
export function nextRetryDelay(category: FailureCategory, failures: number, retryAfter: number | null = null, rand: () => number = Math.random): number {
  const { base, cap } = POLICY[category];
  const exp = Math.min(cap, base * 2 ** Math.max(0, Math.min(20, failures - 1)));
  const jittered = Math.round(exp * (0.85 + 0.3 * rand()));
  return Math.max(Math.min(jittered, cap), retryAfter ?? 0);
}

export const CATEGORY_HE: Record<FailureCategory, string> = {
  quota: "נגמרה יתרת האשראי אצל ספק ה-AI — נדרשת טעינת אשראי על ידי הבעלים",
  auth: "מפתח ה-API נדחה — נדרש מפתח תקין מהבעלים",
  rate: "הגבלת קצב זמנית — ממתינים ומנסים שוב אוטומטית",
  transient: "תקלה זמנית אצל הספק או ברשת — ניסיון חוזר אוטומטי",
};

/**
 * Small in-memory sliding-window limiter. Good enough for a single Render
 * instance; invite codes additionally lock themselves in the database.
 *
 * Two styles:
 *  - rateLimit(key, …)        counts every call (use for per-user / per-target caps)
 *  - failureLimited / recordFailure  count only FAILED attempts. Use these for
 *    anything keyed by IP: a whole school or a parents' evening often shares
 *    ONE public IP, so successful logins/codes must never lock others out.
 */
const buckets = new Map<string, number[]>();

function recent(key: string, windowMs: number, now: number): number[] {
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return hits;
}

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const hits = recent(key, windowMs, now);
  if (hits.length >= max) return false;
  hits.push(now);
  return true;
}

/** True when `key` already has `max` failures inside the window. Does not record anything. */
export function failureLimited(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  return recent(key, windowMs, now).length >= max;
}

export function recordFailure(key: string, now = Date.now()) {
  const hits = buckets.get(key) ?? [];
  hits.push(now);
  buckets.set(key, hits);
}

export function resetRateLimits() {
  buckets.clear();
}

/** Shared numbers: generous per network, strict per target. */
export const LIMITS = {
  /** wrong invite codes from one network in 10 minutes */
  inviteFailuresPerIp: 40,
  /** wrong passwords from one network in 10 minutes */
  loginFailuresPerIp: 60,
  /** wrong passwords for one e-mail in 10 minutes */
  loginFailuresPerEmail: 8,
} as const;

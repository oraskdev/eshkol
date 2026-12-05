import { growthPeriod, type GrowthSelection } from "./period";

/**
 * Filter parsing for the super-admin account report. Pure (no database) so the
 * scope that a KPI card links to can be unit tested: the "new registrations"
 * card opens scope=period with the dashboard's exact range, "learning accounts"
 * opens scope=all.
 */
export type AccountQuery = GrowthSelection & {
  scope?: string; q?: string; method?: string; verified?: string; persona?: string;
  qa?: string; sort?: string; page?: string;
};

export const PAGE_SIZE = 25;
const SORTS = ["new", "old", "email"] as const;
export type AccountSort = (typeof SORTS)[number];

export type AccountFilter = {
  scope: "period" | "all";
  period: ReturnType<typeof growthPeriod>;
  q: string;
  method: "email" | "google" | "unknown" | "";
  verified: "yes" | "no" | "";
  persona: string; // "" = any, "none" = not chosen
  /** include = same scope as the dashboard card (default), exclude = hide QA-labelled, only = QA only */
  qa: "include" | "exclude" | "only";
  sort: AccountSort;
  page: number;
};

export function parseAccountQuery(input: AccountQuery, now = new Date()): AccountFilter {
  const pick = <T extends string, F extends string>(v: unknown, allowed: readonly T[], fallback: F): T | F =>
    typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
  const page = Math.max(1, Math.min(10_000, Number.parseInt(String(input.page ?? "1"), 10) || 1));
  return {
    scope: input.scope === "period" ? "period" : "all",
    period: growthPeriod({ d: input.d, from: input.from, to: input.to }, now),
    // Search is a substring of the e-mail only; trimmed and bounded. Never logged.
    q: typeof input.q === "string" ? input.q.trim().toLowerCase().slice(0, 80) : "",
    method: pick(input.method, ["email", "google", "unknown"] as const, ""),
    verified: pick(input.verified, ["yes", "no"] as const, ""),
    persona: typeof input.persona === "string" ? input.persona.slice(0, 40) : "",
    qa: pick(input.qa, ["include", "exclude", "only"] as const, "include"),
    sort: pick(input.sort, SORTS, "new"),
    page,
  };
}

/** Prisma `where` for the filter. Uses only allowlisted columns. */
export function accountWhere(f: AccountFilter) {
  const and: Record<string, unknown>[] = [];
  if (f.scope === "period") and.push({ createdAt: { gte: f.period.since, lt: f.period.until } });
  if (f.q) and.push({ email: { contains: f.q, mode: "insensitive" } });
  if (f.method === "unknown") and.push({ signupMethod: null });
  else if (f.method) and.push({ signupMethod: f.method });
  if (f.verified === "yes") and.push({ verifiedAt: { not: null } });
  if (f.verified === "no") and.push({ verifiedAt: null });
  if (f.persona === "none") and.push({ persona: null });
  else if (f.persona) and.push({ persona: f.persona });
  if (f.qa === "exclude") and.push({ qaSynthetic: false });
  if (f.qa === "only") and.push({ qaSynthetic: true });
  return and.length ? { AND: and } : {};
}

export function accountOrder(sort: AccountSort) {
  if (sort === "old") return [{ createdAt: "asc" as const }, { id: "asc" as const }];
  if (sort === "email") return [{ email: "asc" as const }, { id: "asc" as const }];
  return [{ createdAt: "desc" as const }, { id: "desc" as const }];
}

/** Query string for links (back links, pagination, export). Drops defaults. */
export function accountQueryString(f: AccountFilter, patch: Partial<Record<keyof AccountQuery, string>> = {}) {
  const p = new URLSearchParams();
  const base: Record<string, string> = {
    scope: f.scope === "period" ? "period" : "",
    q: f.q, method: f.method, verified: f.verified, persona: f.persona,
    qa: f.qa === "include" ? "" : f.qa, sort: f.sort === "new" ? "" : f.sort,
    page: f.page > 1 ? String(f.page) : "",
  };
  if (f.scope === "period") for (const [k, v] of new URLSearchParams(f.period.query)) base[k] = v;
  for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) p.set(k, v);
  return p.toString();
}

/** Only accept back links into the report itself (no open redirects). */
export function safeBackQuery(raw: unknown): string {
  if (typeof raw !== "string" || raw.length > 600) return "";
  return /^[\w%=&.+\-֐-׿]*$/u.test(raw) ? raw : "";
}

/** Israel-time timestamp for display. */
export const israelTime = (d: Date) =>
  new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" }).format(d);

/**
 * Field allowlists for the report. Secret or identifying internals (password hash,
 * Google subject, share code, sessions, tokens) are never selected; login methods
 * are derived as booleans with separate `not: null` counts.
 */
export const ACCOUNT_LIST_SELECT = { id: true, email: true, createdAt: true, verifiedAt: true, persona: true, signupMethod: true, signupAction: true, qaSynthetic: true } as const;
export const ACCOUNT_DETAIL_SELECT = { ...ACCOUNT_LIST_SELECT, consentVersion: true, receiveResources: true, signupPath: true, qaMarkedAt: true } as const;
export const FORBIDDEN_ACCOUNT_FIELDS = ["passwordHash", "googleSub", "shareCode", "sessions", "links"] as const;

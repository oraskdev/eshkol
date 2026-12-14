import { reportFailure, type ReportFailure } from "./report-failure";
import { createSign } from "node:crypto";
import type { ServiceAccount } from "./config";

// Minimal Google Search Console client: OAuth2 JWT-bearer flow with node:crypto, no SDK.
// Tokens stay in this process's memory; nothing here is logged or returned to a page.

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters";
const API = "https://www.googleapis.com/webmasters/v3/sites/";
const INSPECT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";
const TIMEOUT = 15_000;

export type Fetcher = (input: string, init?: RequestInit) => Promise<Response>;
export type GscAuth = { account: ServiceAccount; siteUrl: string };

/** Errors carry only an HTTP status and Google's short message, never a token or key. */
export class GscError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly failure?: ReportFailure,
  ) {
    super(message);
    this.name = "GscError";
  }
}

const b64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

export function jwtClaims(account: ServiceAccount, nowSeconds: number, scope = GSC_SCOPE) {
  return {
    iss: account.client_email,
    scope,
    aud: account.token_uri,
    iat: nowSeconds,
    exp: nowSeconds + 3600,
  };
}

export function signJwt(account: ServiceAccount, nowSeconds: number, scope = GSC_SCOPE): string {
  const unsigned = b64url({ alg: "RS256", typ: "JWT" }) + "." + b64url(jwtClaims(account, nowSeconds, scope));
  const signature = createSign("RSA-SHA256").update(unsigned).sign(account.private_key, "base64url");
  return unsigned + "." + signature;
}

/** Short, safe text for the admin UI: status + Google's message, with anything secret-looking removed. */
export function safeErrorMessage(status: number, body: unknown): string {
  let detail = "";
  if (body && typeof body === "object") {
    const b = body as { error?: unknown; error_description?: unknown };
    if (typeof b.error_description === "string") detail = b.error_description;
    else if (b.error && typeof b.error === "object" && typeof (b.error as { message?: unknown }).message === "string")
      detail = (b.error as { message: string }).message;
    else if (typeof b.error === "string") detail = b.error;
  }
  detail = detail
    .replace(/ya29\.[\w.-]+/gu, "[token]")
    .replace(/Bearer\s+\S+/giu, "Bearer [token]")
    .replace(/[\w.+-]+@[\w.-]+/gu, "[account]")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 200);
  return status ? `Google ${status}${detail ? ": " + detail : ""}` : detail || "Google לא הגיבה";
}

function mapThrown(error: unknown): GscError {
  if (error instanceof GscError) return error;
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError"))
    return new GscError(0, "תם הזמן להמתנה לתשובת Google");
  return new GscError(0, "אין חיבור ל־Google");
}

let cachedToken: { key: string; token: string; expiresAt: number } | null = null;
export const resetGscTokenCache = () => {
  cachedToken = null;
};

export async function accessToken(account: ServiceAccount, fetcher: Fetcher = fetch, now = Date.now(), scope = GSC_SCOPE): Promise<string> {
  const key = account.client_email + " " + account.token_uri + " " + scope;
  if (cachedToken && cachedToken.key === key && now < cachedToken.expiresAt - 5 * 60_000) return cachedToken.token;
  try {
    const res = await fetcher(account.token_uri, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: signJwt(account, Math.floor(now / 1000), scope),
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new GscError(res.status, safeErrorMessage(res.status, body),
      [400, 401, 403].includes(res.status) ? { state: "credentials" } : reportFailure(res.status, body, "search"));
    if (typeof body?.access_token !== "string") throw new GscError(res.status, "Google לא החזירה אסימון גישה");
    const ttl = typeof body.expires_in === "number" && body.expires_in > 0 ? body.expires_in : 3600;
    cachedToken = { key, token: body.access_token, expiresAt: now + ttl * 1000 };
    return body.access_token;
  } catch (error) {
    throw mapThrown(error);
  }
}

async function call<T>(auth: GscAuth, url: string, init: RequestInit, fetcher: Fetcher): Promise<T> {
  const token = await accessToken(auth.account, fetcher);
  try {
    const res = await fetcher(url, {
      ...init,
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const text = await res.text();
    let body: unknown = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
    if (!res.ok) throw new GscError(res.status, safeErrorMessage(res.status, body),
      reportFailure(res.status, body, "search"));
    return body as T;
  } catch (error) {
    throw mapThrown(error);
  }
}

export type ApiRow = { keys?: string[]; clicks: number; impressions: number; ctr?: number; position: number };
export type SearchQuery = { startDate: string; endDate: string; dimensions?: string[]; rowLimit?: number };

export async function searchAnalytics(auth: GscAuth, query: SearchQuery, fetcher: Fetcher = fetch): Promise<ApiRow[]> {
  const body = await call<{ rows?: ApiRow[] }>(
    auth,
    API + encodeURIComponent(auth.siteUrl) + "/searchAnalytics/query",
    { method: "POST", body: JSON.stringify({ type: "web", dataState: "final", ...query }) },
    fetcher,
  );
  return (body?.rows ?? []).filter((r) => [r.clicks, r.impressions, r.position].every(Number.isFinite));
}

// The growth dashboard follows its exact selected dates, including fresh
// observations. A property total is independent of page/query row limits.
export async function searchPropertyTotals(auth: GscAuth, first: string, last: string, fetcher: Fetcher = fetch) {
  const body = await call<{ rows?: ApiRow[]; responseAggregationType?: string }>(
    auth, API + encodeURIComponent(auth.siteUrl) + "/searchAnalytics/query",
    { method: "POST", body: JSON.stringify({
      startDate: first, endDate: last, type: "web", dataState: "all", aggregationType: "byProperty",
    }) }, fetcher,
  );
  if (body?.responseAggregationType !== "byProperty" || !Array.isArray(body.rows) || body.rows.length !== 1)
    return null;
  const row = body.rows[0];
  if (!row || row.keys?.length || ![row.clicks, row.impressions].every(v => Number.isSafeInteger(v) && v >= 0))
    return null;
  return { clicks: row.clicks, impressions: row.impressions };
}

export type ApiSitemap = {
  path: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending?: boolean;
  isSitemapsIndex?: boolean;
  errors?: string;
  warnings?: string;
  contents?: { type?: string; submitted?: string; indexed?: string }[];
};

export async function listSitemaps(auth: GscAuth, fetcher: Fetcher = fetch): Promise<ApiSitemap[]> {
  const body = await call<{ sitemap?: ApiSitemap[] }>(auth, API + encodeURIComponent(auth.siteUrl) + "/sitemaps", { method: "GET" }, fetcher);
  return (body?.sitemap ?? []).filter((s) => typeof s?.path === "string");
}

export async function submitSitemap(auth: GscAuth, feedpath: string, fetcher: Fetcher = fetch): Promise<void> {
  await call(auth, API + encodeURIComponent(auth.siteUrl) + "/sitemaps/" + encodeURIComponent(feedpath), { method: "PUT" }, fetcher);
}

export type Inspection = {
  verdict: string;
  coverage: string;
  lastCrawl?: string;
  googleCanonical?: string;
  userCanonical?: string;
  pageFetchState?: string;
  robotsTxtState?: string;
};

type IndexStatusResult = {
  verdict?: string;
  coverageState?: string;
  lastCrawlTime?: string;
  googleCanonical?: string;
  userCanonical?: string;
  pageFetchState?: string;
  robotsTxtState?: string;
};

/**
 * URL Inspection API (read-only; 2,000/day and 600/min per property). The autopilot passes
 * languageCode "en-US" so coverageState strings are stable for classification.
 */
export async function inspectUrl(auth: GscAuth, inspectionUrl: string, fetcher: Fetcher = fetch, languageCode = "he-IL"): Promise<Inspection> {
  const body = await call<{ inspectionResult?: { indexStatusResult?: IndexStatusResult } }>(
    auth,
    INSPECT,
    { method: "POST", body: JSON.stringify({ inspectionUrl, siteUrl: auth.siteUrl, languageCode }) },
    fetcher,
  );
  const r = body?.inspectionResult?.indexStatusResult;
  return {
    verdict: r?.verdict ?? "UNAVAILABLE",
    coverage: r?.coverageState ?? "",
    lastCrawl: r?.lastCrawlTime,
    googleCanonical: r?.googleCanonical,
    userCanonical: r?.userCanonical,
    pageFetchState: r?.pageFetchState,
    robotsTxtState: r?.robotsTxtState,
  };
}

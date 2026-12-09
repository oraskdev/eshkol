import { SITE } from "../public-site";

// Search Console configuration. Server only by convention: this module never imports
// "server-only" because the editorial runner (plain Node + tsx) also uses it.
// The key itself is never logged, returned to a page, or included in an error message.

export type ServiceAccount = { client_email: string; private_key: string; token_uri: string };
export type GscConfig =
  | { status: "unconfigured" }
  | { status: "invalid" }
  | { status: "ok"; account: ServiceAccount; siteUrl: string };

export const DEFAULT_TOKEN_URI = "https://oauth2.googleapis.com/token";

/** Accepts the service-account JSON either raw or base64-encoded. Returns null when unusable. */
export function parseServiceAccount(raw: string | undefined | null): ServiceAccount | null {
  const value = raw?.trim();
  if (!value) return null;
  let text = value;
  if (!value.startsWith("{")) {
    try {
      text = Buffer.from(value, "base64").toString("utf8").trim();
    } catch {
      return null;
    }
  }
  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  const { client_email, private_key, token_uri } = parsed;
  if (typeof client_email !== "string" || !/^[^@\s]+@[^@\s]+$/u.test(client_email)) return null;
  if (typeof private_key !== "string" || !private_key.includes("PRIVATE KEY")) return null;
  // The signed assertion may only ever be posted to Google's own token endpoint.
  let tokenUri = DEFAULT_TOKEN_URI;
  if (typeof token_uri === "string" && token_uri) {
    const url = URL.canParse(token_uri) ? new URL(token_uri) : null;
    if (!url || url.protocol !== "https:" || !url.hostname.endsWith(".googleapis.com")) return null;
    tokenUri = url.href;
  }
  return { client_email, private_key, token_uri: tokenUri };
}

/** The Search Console property. Only this site's URL-prefix or domain property is accepted. */
export function resolveSiteUrl(raw: string | undefined | null): string | null {
  const value = raw?.trim();
  const host = new URL(SITE).hostname;
  if (!value) return SITE + "/";
  if (value === "sc-domain:" + host) return value;
  const url = URL.canParse(value) ? new URL(value) : null;
  if (!url || url.origin !== SITE || url.search || url.hash) return null;
  return url.origin + (url.pathname.endsWith("/") ? url.pathname : url.pathname + "/");
}

export function gscConfig(env: Record<string, string | undefined> = process.env): GscConfig {
  // GSC_* is the documented name; the older KITA_SEARCH_CONSOLE_* names keep working.
  const raw = env.GSC_SERVICE_ACCOUNT_JSON || env.KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT;
  if (!raw?.trim()) return { status: "unconfigured" };
  const account = parseServiceAccount(raw);
  const siteUrl = resolveSiteUrl(env.GSC_SITE_URL || env.KITA_SEARCH_CONSOLE_PROPERTY);
  if (!account || !siteUrl) return { status: "invalid" };
  return { status: "ok", account, siteUrl };
}

export const gscConfigured = (env: Record<string, string | undefined> = process.env) => gscConfig(env).status === "ok";

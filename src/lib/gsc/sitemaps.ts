import { SITE } from "../public-site";
import { gscConfig, type GscConfig } from "./config";
import { GscError, listSitemaps, submitSitemap, type ApiSitemap, type Fetcher } from "./client";

// Sitemap (re)submission to Search Console. Used by the admin "resubmit" button and, at most once a
// day, by the editorial runner. Runner-safe: no "server-only" import, never throws to the caller.

export const SITEMAP_INDEX = SITE + "/sitemap.xml";
const DAY = 86_400_000;

/** The sitemap index plus any other top-level sitemaps of this site that Google already knows. Capped. */
export function sitemapTargets(listed: Pick<ApiSitemap, "path">[]): string[] {
  const own = listed.map((s) => s.path).filter((p) => typeof p === "string" && p.startsWith(SITE + "/") && !/[?#]/u.test(p));
  return [...new Set([SITEMAP_INDEX, ...own])].slice(0, 10);
}

/** Due when the index was never submitted or the last submission is at least 24 h old. */
export function resubmitDue(listed: ApiSitemap[], now: number): boolean {
  const index = listed.find((s) => s.path === SITEMAP_INDEX);
  const last = index?.lastSubmitted ? Date.parse(index.lastSubmitted) : NaN;
  return !Number.isFinite(last) || now - last >= DAY;
}

export type ResubmitResult = { submitted: string[]; failed: { path: string; message: string }[] };

export async function resubmitSitemaps(
  config: Extract<GscConfig, { status: "ok" }>,
  fetcher: Fetcher = fetch,
  listed?: ApiSitemap[],
): Promise<ResubmitResult> {
  let known = listed;
  if (!known) {
    try {
      known = await listSitemaps(config, fetcher);
    } catch {
      known = []; // Listing is only a convenience; the index is always submitted.
    }
  }
  const result: ResubmitResult = { submitted: [], failed: [] };
  for (const path of sitemapTargets(known)) {
    try {
      await submitSitemap(config, path, fetcher);
      result.submitted.push(path);
    } catch (error) {
      result.failed.push({ path, message: error instanceof GscError ? error.message : "השליחה נכשלה" });
    }
  }
  return result;
}

let lastCheck = 0;
export const resetDailyResubmitGuard = () => {
  lastCheck = 0;
};

/**
 * Called every runner cycle (5 min). Checks Google at most hourly, and resubmits only when the index's
 * lastSubmitted (as Google reports it — survives restarts) is 24 h old. Never throws.
 */
export async function dailySitemapResubmit(
  options: { env?: Record<string, string | undefined>; fetcher?: Fetcher; now?: number } = {},
): Promise<{ status: "unconfigured" | "invalid" | "throttled" | "not-due" | "submitted" | "failed"; detail?: string }> {
  try {
    const now = options.now ?? Date.now();
    const config = gscConfig(options.env ?? process.env);
    if (config.status !== "ok") return { status: config.status };
    if (now - lastCheck < 60 * 60_000) return { status: "throttled" };
    lastCheck = now;
    const fetcher = options.fetcher ?? fetch;
    const listed = await listSitemaps(config, fetcher);
    if (!resubmitDue(listed, now)) return { status: "not-due" };
    const result = await resubmitSitemaps(config, fetcher, listed);
    if (!result.submitted.length) return { status: "failed", detail: result.failed[0]?.message };
    return { status: "submitted", detail: result.submitted.length + " sitemap(s)" + (result.failed.length ? ", " + result.failed.length + " failed" : "") };
  } catch (error) {
    return { status: "failed", detail: error instanceof GscError ? error.message : "unexpected error" };
  }
}

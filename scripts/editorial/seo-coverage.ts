import type { PrismaClient } from "@prisma/client";
import { SITE } from "../../src/lib/public-site";
import { gscConfig } from "../../src/lib/gsc/config";
import { GscError, inspectUrl, type Fetcher, type Inspection } from "../../src/lib/gsc/client";
import {
  DAILY_INSPECTIONS,
  aggregateSnapshot,
  canonicalConflict,
  classifyState,
  dayKey,
  indexNowDue,
  prioritise,
  runInspections,
  sectionOf,
  startOfDay,
  type KnownRow,
} from "../../src/lib/seo/autopilot";
import { sitemapUrls, submitIndexNowUrls, Transient } from "./indexnow";

// Daily "seo-coverage" job of the editorial runner. Every 5-minute cycle it inspects a small
// chunk of sitemap URLs with the Search Console URL Inspection API until the day's budget
// (1,200) is used, resubmits not-indexed URLs to IndexNow (at most weekly per URL), and keeps
// today's coverage snapshot current. Never uses the Google Indexing API. Never throws.

const CHUNK = 150;
const INDEXNOW_BATCH = 500;
const MIN_GAP = 10 * 60_000;

export type SeoCoverageOptions = {
  env?: Record<string, string | undefined>;
  fetcher?: Fetcher;
  now?: number;
  /** URLs to inspect in this call (default 150 per runner cycle). */
  chunk?: number;
  concurrency?: number;
  pauseMs?: number;
  sleep?: (ms: number) => Promise<void>;
  /** Admin "run now": skips the in-process 10-minute gap (the daily budget still applies). */
  force?: boolean;
  sitemap?: () => Promise<string[]>;
  indexNow?: (urls: string[]) => Promise<{ status: "skipped" | "sent" | "failed"; detail: string }>;
};

export type SeoCoverageResult = {
  status: "unconfigured" | "invalid" | "throttled" | "busy" | "deferred" | "done" | "quota" | "failed";
  inspected?: number;
  indexNow?: number;
  detail?: string;
};

let lastRun = 0;
let running = false;
export const resetSeoCoverageGuard = () => {
  lastRun = 0;
  running = false;
};

const short = (error: unknown) => (error instanceof GscError ? error.message : error instanceof Error ? error.message : "error").slice(0, 200);
const date = (s: string | undefined) => (s && Number.isFinite(Date.parse(s)) ? new Date(s) : null);

async function log(db: PrismaClient, action: string, detail: string, ok: boolean, url: string | null = null) {
  await db.seoAutopilotLog.create({ data: { action, detail: detail.slice(0, 500), ok, url } }).catch(() => undefined);
}

export async function seoCoverage(db: PrismaClient, options: SeoCoverageOptions = {}): Promise<SeoCoverageResult> {
  const config = gscConfig(options.env ?? process.env);
  if (config.status !== "ok") return { status: config.status };
  const now = options.now ?? Date.now();
  if (running) return { status: "busy" };
  if (!options.force && now - lastRun < MIN_GAP) return { status: "throttled" };
  running = true;
  lastRun = now;
  try {
    return await cycle(db, config, options, now);
  } catch (error) {
    await log(db, "run-failed", short(error), false);
    return { status: "failed", detail: short(error) };
  } finally {
    running = false;
  }
}

async function cycle(
  db: PrismaClient,
  config: Extract<ReturnType<typeof gscConfig>, { status: "ok" }>,
  options: SeoCoverageOptions,
  now: number,
): Promise<SeoCoverageResult> {
  const fetcher = options.fetcher ?? fetch;
  const today = new Date(startOfDay(now));
  const [usedToday, quotaStop, snapshot] = await Promise.all([
    db.seoUrlStatus.count({ where: { inspectedAt: { gte: today } } }),
    db.seoAutopilotLog.findFirst({ where: { action: "quota-stop", at: { gte: today } }, select: { id: true } }),
    db.seoCoverageSnapshot.findUnique({ where: { date: dayKey(now) }, select: { date: true } }),
  ]);
  const budget = quotaStop ? 0 : Math.max(0, Math.min(options.chunk ?? CHUNK, DAILY_INSPECTIONS - usedToday));
  // Day's work is done and today's snapshot exists: nothing to do until tomorrow.
  if (!budget && snapshot && !options.force) return { status: "done", inspected: 0, detail: quotaStop ? "paused until tomorrow after a quota stop" : "daily budget used" };

  // The live sitemap index and its child sitemaps define which URLs matter. Nothing hard-coded.
  let sitemap: string[];
  try {
    sitemap = await (options.sitemap ?? (() => sitemapUrls(fetcher as typeof fetch)))();
  } catch (error) {
    // A 5xx while Render switches instances after a deploy is not a failure: skip quietly and
    // let the next radar cycle (5 minutes) try again instead of waiting out the 10-minute gap.
    if (error instanceof Transient) {
      lastRun = 0;
      return { status: "deferred", detail: "site switching instances" };
    }
    await log(db, "sitemap-read", "קריאת מפת האתר נכשלה: " + short(error), false);
    return { status: "failed", detail: "sitemap unavailable" };
  }
  sitemap = [...new Set(sitemap.filter((u) => URL.canParse(u) && new URL(u).origin === SITE))];
  const inSitemap = new Set(sitemap);

  const rows = await db.seoUrlStatus.findMany({
    select: { url: true, verdict: true, coverageState: true, inspectedAt: true, inSitemap: true, googleCanonical: true, userCanonical: true, firstIndexedAt: true },
  });
  const known = new Map(rows.map((r) => [r.url, r]));

  // Keep in_sitemap in step with the live sitemap (rows are kept for history, never deleted).
  const gone = rows.filter((r) => r.inSitemap && !inSitemap.has(r.url)).map((r) => r.url);
  const back = rows.filter((r) => !r.inSitemap && inSitemap.has(r.url)).map((r) => r.url);
  for (let i = 0; i < gone.length; i += 1000) await db.seoUrlStatus.updateMany({ where: { url: { in: gone.slice(i, i + 1000) } }, data: { inSitemap: false } });
  for (let i = 0; i < back.length; i += 1000) await db.seoUrlStatus.updateMany({ where: { url: { in: back.slice(i, i + 1000) } }, data: { inSitemap: true } });

  // 1) URL Inspection, in priority order.
  const targets = prioritise(sitemap, known as Map<string, KnownRow>, now, budget);
  const run = await runInspections<Inspection>(targets, (url) => inspectUrl(config, url, fetcher, "en-US"), {
    concurrency: options.concurrency ?? 2,
    pauseMs: options.pauseMs ?? 400,
    sleep: options.sleep,
  });
  let indexedNow = 0;
  for (const outcome of run.results) {
    const path = new URL(outcome.url).pathname;
    const prior = known.get(outcome.url);
    const at = new Date(now);
    if (!outcome.ok) {
      const data = { path, section: sectionOf(path), verdict: "ERROR", coverageState: null, inspectedAt: at, inSitemap: true };
      await db.seoUrlStatus.upsert({ where: { url: outcome.url }, create: { url: outcome.url, ...data }, update: data });
      known.set(outcome.url, { ...(prior ?? { googleCanonical: null, userCanonical: null, firstIndexedAt: null }), url: outcome.url, ...data });
      await log(db, "inspect-error", short(outcome.error), false, outcome.url);
      continue;
    }
    const r = outcome.value;
    const indexed = classifyState(r.verdict, r.coverage) === "indexed";
    const data = {
      path,
      section: sectionOf(path),
      coverageState: r.coverage || null,
      verdict: r.verdict,
      lastCrawlAt: date(r.lastCrawl),
      googleCanonical: r.googleCanonical ?? null,
      userCanonical: r.userCanonical ?? null,
      pageFetchState: r.pageFetchState ?? null,
      robotsState: r.robotsTxtState ?? null,
      inspectedAt: at,
      inSitemap: true,
      ...(indexed && !prior?.firstIndexedAt ? { firstIndexedAt: at } : {}),
    };
    await db.seoUrlStatus.upsert({ where: { url: outcome.url }, create: { url: outcome.url, ...data }, update: data });
    if (indexed && !prior?.firstIndexedAt) {
      indexedNow++;
      if (prior) await log(db, "newly-indexed", "העמוד נכנס לאינדקס של Google", true, outcome.url);
    }
    if (canonicalConflict(data) && !(prior && canonicalConflict(prior)))
      await log(db, "canonical-conflict", "Google בחרה canonical אחר: " + data.googleCanonical + " (הוצהר: " + data.userCanonical + ")", false, outcome.url);
    known.set(outcome.url, { ...(prior ?? {}), url: outcome.url, ...data, firstIndexedAt: data.firstIndexedAt ?? prior?.firstIndexedAt ?? null });
  }
  const inspected = run.results.length;
  if (inspected)
    await log(db, "inspect", `נבדקו ${inspected} כתובות (${indexedNow} חדשות באינדקס). היום: ${usedToday + inspected}/${DAILY_INSPECTIONS}`, true);
  if (run.stopped === "quota") await log(db, "quota-stop", "המכסה היומית של Google נוצלה; הבדיקות ימשיכו מחר. " + short(run.stopError), false);
  if (run.stopped === "transient") await log(db, "inspect-paused", "שגיאות רשת חוזרות; ננסה שוב במחזור הבא. " + short(run.stopError), false);

  // 2) IndexNow for not-indexed URLs, at most once per URL per 7 days.
  const candidates = await db.seoUrlStatus.findMany({
    where: { inSitemap: true, coverageState: { not: null }, NOT: { verdict: "PASS" }, OR: [{ lastIndexnowAt: null }, { lastIndexnowAt: { lt: new Date(now - 7 * 86_400_000) } }] },
    select: { url: true, verdict: true, coverageState: true, lastIndexnowAt: true },
    orderBy: { url: "asc" },
  });
  const due = candidates.filter((c) => indexNowDue(c, now)).slice(0, INDEXNOW_BATCH).map((c) => c.url);
  let sent = 0;
  if (due.length) {
    const result = await (options.indexNow ?? ((urls: string[]) => submitIndexNowUrls(urls, fetcher as typeof fetch)))(due);
    if (result.status === "sent") {
      sent = due.length;
      for (let i = 0; i < due.length; i += 1000)
        await db.seoUrlStatus.updateMany({ where: { url: { in: due.slice(i, i + 1000) } }, data: { lastIndexnowAt: new Date(now) } });
      await log(db, "indexnow", `נשלחו ל־IndexNow ${due.length} כתובות שעוד לא באינדקס (${result.detail}). לדוגמה: ${new URL(due[0]).pathname}`, true);
    } else if (result.status === "failed") await log(db, "indexnow", "שליחה ל־IndexNow נכשלה: " + result.detail, false);
  }

  // 3) Today's snapshot (upserted each cycle so it reflects the latest inspections).
  const snap = aggregateSnapshot(sitemap, known as Map<string, { verdict: string | null; coverageState: string | null }>, now);
  const data = { totalUrls: snap.totalUrls, inspected: snap.inspected, indexed: snap.indexed, byState: snap.byState, bySection: snap.bySection };
  await db.seoCoverageSnapshot.upsert({ where: { date: snap.date }, create: { date: snap.date, ...data }, update: data });

  return { status: run.stopped === "quota" ? "quota" : "done", inspected, indexNow: sent, detail: `${snap.indexed}/${snap.totalUrls} indexed` };
}

import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: () => undefined, revalidatePath: () => undefined }));
import { GscError, resetGscTokenCache } from "../src/lib/gsc/client";
import {
  DAILY_INSPECTIONS,
  STATE_INFO,
  aggregateSnapshot,
  canonicalConflict,
  classifyState,
  hintFor,
  indexNowDue,
  isQuotaError,
  prioritise,
  runInspections,
  sectionOf,
  selectDiscovery,
} from "../src/lib/seo/autopilot";
import { DiscoveryList } from "../src/components/seo/DiscoveryLinks";
import { resetSeoCoverageGuard, seoCoverage } from "../scripts/editorial/seo-coverage";
import { submitIndexNowUrls, Transient } from "../scripts/editorial/indexnow";

// All Google and IndexNow calls are mocked: no network in these tests.
const S = "https://kitaalef.com";
const DAY = 86_400_000;
const NOW = Date.parse("2026-12-09T12:00:00Z");
const db = new PrismaClient();
afterAll(() => db.$disconnect());

describe("section derivation", () => {
  it("derives the section from the first path segment, ignoring a language prefix", () => {
    expect(sectionOf("/learn/median")).toBe("learn");
    expect(sectionOf(S + "/tools/area-calculator")).toBe("tools");
    expect(sectionOf("/worksheets/grades/grade-1")).toBe("worksheets");
    expect(sectionOf("/news/some-story")).toBe("news");
    expect(sectionOf("/magazine/category/exams")).toBe("magazine");
    expect(sectionOf("/games/memory")).toBe("games");
    expect(sectionOf("/en/learn/median")).toBe("learn");
    expect(sectionOf("/")).toBe("other");
    expect(sectionOf("/hanukkah")).toBe("other");
    expect(sectionOf("/learning-account")).toBe("other");
    expect(sectionOf("/other/x")).toBe("other");
  });
});

describe("state → Hebrew hint", () => {
  it("maps Google's coverage states to a state, a Hebrew explanation and a fix hint", () => {
    expect(classifyState("PASS", "Submitted and indexed")).toBe("indexed");
    expect(classifyState("NEUTRAL", "Discovered - currently not indexed")).toBe("discovered");
    expect(classifyState("NEUTRAL", "Crawled - currently not indexed")).toBe("crawled");
    expect(classifyState("NEUTRAL", "URL is unknown to Google")).toBe("unknown");
    expect(classifyState("NEUTRAL", "Alternate page with proper canonical tag")).toBe("duplicate");
    expect(classifyState("NEUTRAL", "Duplicate, Google chose different canonical than user")).toBe("duplicate");
    expect(classifyState("NEUTRAL", "Excluded by ‘noindex’ tag")).toBe("noindex");
    expect(classifyState("NEUTRAL", "Page with redirect")).toBe("redirect");
    expect(classifyState("FAIL", "Not found (404)")).toBe("not-found");
    expect(classifyState("FAIL", "Soft 404")).toBe("soft-404");
    expect(classifyState("FAIL", "Blocked by robots.txt")).toBe("blocked");
    expect(classifyState("FAIL", "Server error (5xx)")).toBe("server-error");
    expect(classifyState("ERROR", null)).toBe("error");
    expect(classifyState(null, null)).toBe("uninspected");
    expect(classifyState("NEUTRAL", "Something new")).toBe("other");
    expect(hintFor("NEUTRAL", "Discovered - currently not indexed").hint).toMatch(/קישורים פנימיים/u);
    expect(hintFor("NEUTRAL", "URL is unknown to Google").label).toBe("לא מוכר ל־Google");
    for (const info of Object.values(STATE_INFO)) {
      expect(info.label).toMatch(/[֐-׿]/u);
      expect(info.explain).toMatch(/[֐-׿]/u);
      expect(info.hint).toMatch(/[֐-׿]/u);
    }
    // Only Discovered, Unknown and Crawled-not-indexed are resubmitted automatically.
    expect(Object.entries(STATE_INFO).filter(([, i]) => i.resubmit).map(([k]) => k).sort()).toEqual(["crawled", "discovered", "unknown"]);
  });
});

describe("prioritisation", () => {
  const at = (msAgo: number) => new Date(NOW - msAgo);
  const sitemap = ["/a", "/b", "/c", "/d", "/e", "/f", "/g", "/h"].map((p) => S + p);
  const rows = [
    { url: S + "/b", verdict: "NEUTRAL", inspectedAt: at(2 * DAY) },
    { url: S + "/c", verdict: "NEUTRAL", inspectedAt: at(5 * DAY) },
    { url: S + "/d", verdict: "PASS", inspectedAt: at(20 * DAY) },
    { url: S + "/e", verdict: "PASS", inspectedAt: at(3 * DAY) }, // indexed, fresh: skipped
    { url: S + "/f", verdict: "NEUTRAL", inspectedAt: at(60_000) }, // already inspected today: skipped
    { url: S + "/g", verdict: "PASS", inspectedAt: at(30 * DAY) },
    { url: S + "/gone", verdict: "NEUTRAL", inspectedAt: at(9 * DAY) }, // no longer in the sitemap
  ];
  it("puts never-inspected first, then not-indexed oldest first, then stale indexed", () => {
    expect(prioritise(sitemap, rows, NOW, 100).map((u) => u.slice(S.length))).toEqual(["/a", "/h", "/c", "/b", "/g", "/d"]);
  });
  it("respects the limit", () => {
    expect(prioritise(sitemap, rows, NOW, 3).map((u) => u.slice(S.length))).toEqual(["/a", "/h", "/c"]);
    expect(prioritise(sitemap, rows, NOW, 0)).toEqual([]);
    expect(DAILY_INSPECTIONS).toBeLessThanOrEqual(1200);
  });
});

describe("quota stop", () => {
  it("stops cleanly on a 429 and makes no further calls", async () => {
    const urls = Array.from({ length: 20 }, (_, i) => S + "/p" + i);
    let calls = 0;
    const run = await runInspections(
      urls,
      async (url) => {
        calls++;
        if (url.endsWith("/p5")) throw new GscError(429, "Google 429: Quota exceeded");
        return url;
      },
      { concurrency: 1, pauseMs: 0 },
    );
    expect(run.stopped).toBe("quota");
    expect(calls).toBe(6);
    expect(run.results).toHaveLength(5);
    expect(isQuotaError(new GscError(403, "Google 403: Quota exceeded for quota metric"))).toBe(true);
    expect(isQuotaError(new GscError(403, "Google 403: User does not have sufficient permission"))).toBe(false);
  });
  it("keeps permanent per-URL errors and pauses after repeated network errors", async () => {
    const run = await runInspections([S + "/x", S + "/y"], async (u) => {
      if (u.endsWith("/x")) throw new GscError(400, "bad url");
      return u;
    }, { concurrency: 2, pauseMs: 0 });
    expect(run.stopped).toBeNull();
    expect(run.results.map((r) => r.ok).sort()).toEqual([false, true]);
    const flaky = await runInspections(Array.from({ length: 10 }, (_, i) => S + "/n" + i), async () => {
      throw new GscError(0, "network");
    }, { concurrency: 1, pauseMs: 0 });
    expect(flaky.stopped).toBe("transient");
    expect(flaky.results).toEqual([]);
  });
});

describe("IndexNow 7-day throttle", () => {
  const row = (coverageState: string, lastIndexnowAt: Date | null, verdict = "NEUTRAL") => ({ url: S + "/x", verdict, coverageState, lastIndexnowAt });
  it("resubmits only not-indexed states, at most once per 7 days", () => {
    expect(indexNowDue(row("Discovered - currently not indexed", null), NOW)).toBe(true);
    expect(indexNowDue(row("URL is unknown to Google", new Date(NOW - 8 * DAY)), NOW)).toBe(true);
    expect(indexNowDue(row("Crawled - currently not indexed", new Date(NOW - 7 * DAY)), NOW)).toBe(true);
    expect(indexNowDue(row("Discovered - currently not indexed", new Date(NOW - 6 * DAY)), NOW)).toBe(false);
    expect(indexNowDue(row("Submitted and indexed", null, "PASS"), NOW)).toBe(false);
    expect(indexNowDue(row("Page with redirect", null), NOW)).toBe(false);
  });
  it("sends a batch through the IndexNow endpoint only in production with a key", async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "indexnow-key-"));
    writeFileSync(path.join(dir, "0123456789abcdef0123456789abcdef.txt"), "0123456789abcdef0123456789abcdef");
    const posts: { urlList: string[]; host: string }[] = [];
    const fetcher = (async (_: string, init?: RequestInit) => {
      posts.push(JSON.parse(String(init?.body)));
      return new Response("", { status: 202 });
    }) as typeof fetch;
    expect((await submitIndexNowUrls([S + "/a"], fetcher, undefined, dir)).status).toBe("skipped");
    const sent = await submitIndexNowUrls([S + "/a", S + "/a", "https://evil.example/x", S + "/b?q=1"], fetcher, "c".repeat(40), dir);
    expect(sent.status).toBe("sent");
    expect(posts).toEqual([expect.objectContaining({ host: "kitaalef.com", urlList: [S + "/a"] })]);
  });
});

describe("canonical conflicts", () => {
  it("flags only a real difference between Google's and the declared canonical", () => {
    expect(canonicalConflict({ googleCanonical: S + "/a/", userCanonical: S + "/a" })).toBe(false);
    expect(canonicalConflict({ googleCanonical: S + "/a", userCanonical: S + "/b" })).toBe(true);
    expect(canonicalConflict({ googleCanonical: null, userCanonical: S + "/b" })).toBe(false);
  });
});

describe("discovery block", () => {
  const titles: Record<string, string> = { "learn/a": "שבר פשוט", "learn/b": "חיבור עד 10", "learn/c": "אחוזים", "tools/t1": "מחשבון שטח", "worksheets/w1": "דף חשבון", "worksheets/w2": "דף קריאה" };
  const titleOf = (section: string, slug: string) => titles[section + "/" + slug];
  const rows = [
    ...["a", "b", "c", "missing"].map((s) => ({ path: "/learn/" + s, section: "learn" })),
    { path: "/tools/t1", section: "tools" },
    { path: "/worksheets/w1", section: "worksheets" },
    { path: "/worksheets/w2", section: "worksheets" },
    { path: "/news/x", section: "news" },
    { path: "/worksheets/grades/grade-1", section: "worksheets" },
  ];
  it("lists only learn/tools/worksheets pages with real titles, alternating sections, at most 12", () => {
    const picked = selectDiscovery(rows, "2026-12-09", titleOf);
    expect(picked).toHaveLength(6);
    expect(new Set(picked.map((p) => p.href))).toEqual(new Set(["/learn/a", "/learn/b", "/learn/c", "/tools/t1", "/worksheets/w1", "/worksheets/w2"]));
    expect(picked.slice(0, 3).map((p) => p.section)).toEqual(["learn", "tools", "worksheets"]);
    expect(picked.every((p) => p.title === titleOf(p.section, p.href.split("/")[2]))).toBe(true);
    const many = Array.from({ length: 40 }, (_, i) => ({ path: "/learn/l" + String(i).padStart(2, "0"), section: "learn" }));
    expect(selectDiscovery(many, "2026-12-09", () => "שיעור")).toHaveLength(12);
  });
  it("rotates deterministically by date", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ path: "/learn/l" + String(i).padStart(2, "0"), section: "learn" }));
    const a = selectDiscovery(many, "2026-12-09", () => "שיעור").map((p) => p.href);
    expect(selectDiscovery([...many].reverse(), "2026-12-09", () => "שיעור").map((p) => p.href)).toEqual(a);
    const b = selectDiscovery(many, "2026-12-10", () => "שיעור").map((p) => p.href);
    expect(b).not.toEqual(a);
    expect(b).toHaveLength(12);
  });
  it("renders nothing when there is nothing to show", () => {
    expect(selectDiscovery([], "2026-12-09", titleOf)).toEqual([]);
    expect(DiscoveryList({ links: [] })).toBeNull();
    expect(DiscoveryList({ links: selectDiscovery(rows, "2026-12-09", titleOf) })).not.toBeNull();
  });
  it("the async block renders nothing while the table is empty", async () => {
    const { DiscoveryLinks } = await import("../src/components/seo/DiscoveryLinks");
    await db.seoUrlStatus.deleteMany();
    expect(await DiscoveryLinks()).toBeNull();
  });
});

describe("snapshot aggregation", () => {
  it("counts sitemap URLs by state and by section, uninspected included", () => {
    const sitemap = [S + "/learn/a", S + "/learn/b", S + "/tools/t", S + "/news/n", S + "/", S + "/learn/a"];
    const rows = [
      { url: S + "/learn/a", verdict: "PASS", coverageState: "Submitted and indexed" },
      { url: S + "/learn/b", verdict: "NEUTRAL", coverageState: "Discovered - currently not indexed" },
      { url: S + "/tools/t", verdict: "NEUTRAL", coverageState: "URL is unknown to Google" },
      { url: S + "/", verdict: "PASS", coverageState: "Submitted and indexed" },
      { url: S + "/old", verdict: "PASS", coverageState: "Submitted and indexed" }, // not in sitemap
    ];
    const snap = aggregateSnapshot(sitemap, rows, NOW);
    expect(snap).toMatchObject({ date: "2026-12-09", totalUrls: 5, inspected: 4, indexed: 2 });
    expect(snap.byState).toEqual({ indexed: 2, discovered: 1, unknown: 1, uninspected: 1 });
    expect(snap.bySection.learn).toEqual({ states: { indexed: 1, discovered: 1 }, total: 2, inspected: 2, indexed: 1 });
    expect(snap.bySection.tools).toEqual({ states: { unknown: 1 }, total: 1, inspected: 1, indexed: 0 });
    expect(snap.bySection.news).toEqual({ states: { uninspected: 1 }, total: 1, inspected: 0, indexed: 0 });
    expect(snap.bySection.other).toEqual({ states: { indexed: 1 }, total: 1, inspected: 1, indexed: 1 });
  });
});

describe("seo-coverage job (database, mocked Google)", () => {
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const pem = privateKey.export({ format: "pem", type: "pkcs8" }).toString();
  const env = { GSC_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: "qa@fixture.iam.gserviceaccount.com", private_key: pem }) };
  const sitemap = ["/", "/learn/a", "/learn/b", "/tools/t", "/news/n"].map((p) => S + p);
  const coverage: Record<string, [string, string]> = {
    "/": ["PASS", "Submitted and indexed"],
    "/learn/a": ["NEUTRAL", "Discovered - currently not indexed"],
    "/learn/b": ["NEUTRAL", "URL is unknown to Google"],
    "/tools/t": ["NEUTRAL", "Duplicate, Google chose different canonical than user"],
    "/news/n": ["PASS", "Submitted and indexed"],
  };
  function google(quotaAfter = Infinity) {
    const inspected: string[] = [];
    const fetcher = (async (url: string, init?: RequestInit) => {
      if (url.includes("oauth2")) return Response.json({ access_token: "fixture-token", expires_in: 3600 });
      if (url.includes("urlInspection")) {
        const body = JSON.parse(String(init?.body));
        expect(body.languageCode).toBe("en-US");
        if (inspected.length >= quotaAfter) return Response.json({ error: { message: "Quota exceeded" } }, { status: 429 });
        inspected.push(body.inspectionUrl);
        const p = new URL(body.inspectionUrl).pathname;
        const [verdict, coverageState] = coverage[p];
        return Response.json({
          inspectionResult: {
            indexStatusResult: {
              verdict,
              coverageState,
              lastCrawlTime: "2026-12-01T10:00:00Z",
              userCanonical: body.inspectionUrl,
              googleCanonical: p === "/tools/t" ? S + "/tools/other" : body.inspectionUrl,
              pageFetchState: "SUCCESSFUL",
              robotsTxtState: "ALLOWED",
            },
          },
        });
      }
      throw Error("unexpected network call " + url);
    }) as typeof fetch;
    return { fetcher, inspected };
  }
  const opts = { env, concurrency: 1, pauseMs: 0, sitemap: async () => sitemap };

  beforeEach(async () => {
    resetSeoCoverageGuard();
    resetGscTokenCache();
    await db.seoUrlStatus.deleteMany();
    await db.seoCoverageSnapshot.deleteMany();
    await db.seoAutopilotLog.deleteMany();
  });

  it("does nothing when Search Console is unconfigured", async () => {
    expect(await seoCoverage(db, { env: {} })).toEqual({ status: "unconfigured" });
    expect(await db.seoAutopilotLog.count()).toBe(0);
  });

  it("inspects, upserts, resubmits not-indexed URLs weekly, writes the snapshot and logs", async () => {
    const g = google();
    const sent: string[][] = [];
    const indexNow = async (urls: string[]) => {
      sent.push(urls);
      return { status: "sent" as const, detail: urls.length + " URLs, HTTP 200" };
    };
    const first = await seoCoverage(db, { ...opts, fetcher: g.fetcher, now: NOW, indexNow });
    expect(first).toMatchObject({ status: "done", inspected: 5, indexNow: 2 });
    expect(g.inspected).toEqual(sitemap);
    const a = await db.seoUrlStatus.findUniqueOrThrow({ where: { url: S + "/learn/a" } });
    expect(a).toMatchObject({ path: "/learn/a", section: "learn", verdict: "NEUTRAL", coverageState: "Discovered - currently not indexed", pageFetchState: "SUCCESSFUL", robotsState: "ALLOWED" });
    expect(a.lastIndexnowAt?.getTime()).toBe(NOW);
    expect((await db.seoUrlStatus.findUniqueOrThrow({ where: { url: S + "/" } })).firstIndexedAt?.getTime()).toBe(NOW);
    expect(sent).toEqual([[S + "/learn/a", S + "/learn/b"]]);
    const snap = await db.seoCoverageSnapshot.findUniqueOrThrow({ where: { date: "2026-12-09" } });
    expect(snap).toMatchObject({ totalUrls: 5, inspected: 5, indexed: 2 });
    expect(snap.byState).toEqual({ indexed: 2, discovered: 1, unknown: 1, duplicate: 1 });
    const actions = (await db.seoAutopilotLog.findMany()).map((l) => l.action).sort();
    expect(actions).toEqual(["canonical-conflict", "indexnow", "inspect"]);

    // Next day: not-indexed URLs are re-inspected, fresh indexed ones are not; IndexNow waits 7 days.
    resetSeoCoverageGuard();
    const g2 = google();
    const second = await seoCoverage(db, { ...opts, fetcher: g2.fetcher, now: NOW + DAY, indexNow });
    expect(g2.inspected.sort()).toEqual([S + "/learn/a", S + "/learn/b", S + "/tools/t"]);
    expect(second.indexNow).toBe(0);
    expect(sent).toHaveLength(1);
    resetSeoCoverageGuard();
    const later = await seoCoverage(db, { ...opts, fetcher: google().fetcher, now: NOW + 8 * DAY, indexNow });
    expect(later.indexNow).toBe(2);
    expect(await db.seoCoverageSnapshot.count()).toBe(3);
  });

  it("defers quietly when the site answers 5xx during a deploy switchover, then retries next cycle", async () => {
    const g = google();
    const deferred = await seoCoverage(db, { ...opts, fetcher: g.fetcher, now: NOW, sitemap: async () => { throw new Transient(502); } });
    expect(deferred).toEqual({ status: "deferred", detail: "site switching instances" });
    expect(await db.seoAutopilotLog.count()).toBe(0);
    expect(g.inspected).toEqual([]);
    // No 10-minute throttle after a deferral: the next 5-minute cycle runs.
    const next = await seoCoverage(db, { ...opts, fetcher: g.fetcher, now: NOW + 5 * 60_000, indexNow: async () => ({ status: "skipped", detail: "" }) });
    expect(next).toMatchObject({ status: "done", inspected: 5 });
  });

  it("still logs a non-transient sitemap failure", async () => {
    const result = await seoCoverage(db, { ...opts, now: NOW, sitemap: async () => { throw new Error("IndexNow read failed /sitemap.xml HTTP 404"); } });
    expect(result).toEqual({ status: "failed", detail: "sitemap unavailable" });
    expect((await db.seoAutopilotLog.findFirstOrThrow()).action).toBe("sitemap-read");
  });

  it("stops on Google's quota answer, logs it and pauses for the rest of the day", async () => {
    const g = google(2);
    const result = await seoCoverage(db, { ...opts, fetcher: g.fetcher, now: NOW, indexNow: async () => ({ status: "skipped", detail: "" }) });
    expect(result).toMatchObject({ status: "quota", inspected: 2 });
    expect(await db.seoUrlStatus.count()).toBe(2);
    const stop = await db.seoAutopilotLog.findFirstOrThrow({ where: { action: "quota-stop" } });
    expect(stop.ok).toBe(false);
    expect(stop.detail).not.toMatch(/fixture-token|PRIVATE KEY/u);
    resetSeoCoverageGuard();
    const g2 = google();
    expect(await seoCoverage(db, { ...opts, fetcher: g2.fetcher, now: NOW + 60 * 60_000 })).toMatchObject({ status: "done", inspected: 0 });
    expect(g2.inspected).toEqual([]);
  });
});

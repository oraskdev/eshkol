import { generateKeyPairSync, verify } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { gscConfig, parseServiceAccount, resolveSiteUrl } from "../src/lib/gsc/config";
import { searchPropertyTotals, accessToken, GSC_SCOPE, jwtClaims, resetGscTokenCache, safeErrorMessage, signJwt } from "../src/lib/gsc/client";
import { CTR_CURVE, expectedCtr, findOpportunities, thresholds } from "../src/lib/gsc/opportunities";
import { getGscData, gscWindows, invalidateGscCache, summarizeGsc } from "../src/lib/gsc/report";
import { dailySitemapResubmit, resetDailyResubmitGuard, resubmitDue, sitemapTargets, SITEMAP_INDEX } from "../src/lib/gsc/sitemaps";

const origin = "https://kitaalef.com";
// Generated per run: no real key is ever used or stored by the tests.
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ format: "pem", type: "pkcs8" }).toString();
const sa = { type: "service_account", client_email: "qa@fixture.iam.gserviceaccount.com", private_key: pem };
const json = JSON.stringify(sa);

beforeEach(() => {
  resetGscTokenCache();
  invalidateGscCache();
  resetDailyResubmitGuard();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("config parsing", () => {
  it("accepts raw JSON and base64 JSON, defaults token_uri", () => {
    const raw = parseServiceAccount(json);
    expect(raw).toEqual({ client_email: sa.client_email, private_key: pem, token_uri: "https://oauth2.googleapis.com/token" });
    expect(parseServiceAccount(Buffer.from(json).toString("base64"))).toEqual(raw);
    expect(parseServiceAccount("  " + json + "\n")).toEqual(raw);
  });
  it("rejects empty, malformed or redirected credentials", () => {
    expect(parseServiceAccount(undefined)).toBeNull();
    expect(parseServiceAccount("")).toBeNull();
    expect(parseServiceAccount("not base64 json")).toBeNull();
    expect(parseServiceAccount(JSON.stringify({ client_email: "x@y" }))).toBeNull();
    expect(parseServiceAccount(JSON.stringify({ ...sa, token_uri: "https://evil.example/token" }))).toBeNull();
    expect(parseServiceAccount(JSON.stringify({ ...sa, token_uri: "https://oauth2.googleapis.com/token" }))?.token_uri).toBe("https://oauth2.googleapis.com/token");
  });
  it("resolves only this site's property, with a trailing slash", () => {
    expect(resolveSiteUrl(undefined)).toBe(origin + "/");
    expect(resolveSiteUrl(origin)).toBe(origin + "/");
    expect(resolveSiteUrl("sc-domain:kitaalef.com")).toBe("sc-domain:kitaalef.com");
    expect(resolveSiteUrl("https://example.com/")).toBeNull();
    expect(resolveSiteUrl("sc-domain:example.com")).toBeNull();
  });
  it("reports unconfigured / invalid / ok and reads the older env names as fallback", () => {
    expect(gscConfig({})).toEqual({ status: "unconfigured" });
    expect(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: "{bad" })).toEqual({ status: "invalid" });
    expect(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: json, GSC_SITE_URL: "https://other.example/" })).toEqual({ status: "invalid" });
    expect(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: json })).toMatchObject({ status: "ok", siteUrl: origin + "/" });
    expect(gscConfig({ KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT: json, KITA_SEARCH_CONSOLE_PROPERTY: "sc-domain:kitaalef.com" })).toMatchObject({ status: "ok", siteUrl: "sc-domain:kitaalef.com" });
  });
});

describe("JWT bearer auth", () => {
  const account = parseServiceAccount(json)!;
  it("builds the documented claims", () => {
    expect(jwtClaims(account, 1000)).toEqual({ iss: sa.client_email, scope: GSC_SCOPE, aud: "https://oauth2.googleapis.com/token", iat: 1000, exp: 4600 });
    expect(GSC_SCOPE).toBe("https://www.googleapis.com/auth/webmasters");
  });
  it("signs RS256 so the matching public key verifies it", () => {
    const [h, c, s] = signJwt(account, 1000).split(".");
    expect(JSON.parse(Buffer.from(h, "base64url").toString())).toEqual({ alg: "RS256", typ: "JWT" });
    expect(JSON.parse(Buffer.from(c, "base64url").toString()).iss).toBe(sa.client_email);
    expect(verify("RSA-SHA256", Buffer.from(h + "." + c), publicKey, Buffer.from(s, "base64url"))).toBe(true);
  });
  it("caches the token until five minutes before expiry", async () => {
    const fetcher = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(String(init?.body)).toContain("grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer");
      return Response.json({ access_token: "fixture-token", expires_in: 3600 });
    });
    const t0 = 1_700_000_000_000;
    expect(await accessToken(account, fetcher, t0)).toBe("fixture-token");
    await accessToken(account, fetcher, t0 + 50 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await accessToken(account, fetcher, t0 + 56 * 60_000);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("maps token errors to a short message", async () => {
    const fetcher = vi.fn(async () => Response.json({ error: "invalid_grant", error_description: "Invalid JWT Signature." }, { status: 400 }));
    await expect(accessToken(account, fetcher)).rejects.toMatchObject({ status: 400, message: "Google 400: Invalid JWT Signature." });
  });
  it("redacts tokens and account addresses from Google messages", () => {
    const msg = safeErrorMessage(403, { error: { message: "User a@b.iam.gserviceaccount.com lacks access; Bearer ya29.abc-def" } });
    expect(msg).toBe("Google 403: User [account] lacks access; Bearer [token]");
    expect(msg).not.toContain("ya29");
  });
});

describe("CTR curve and opportunities", () => {
  it("follows the typical curve and decreases with position", () => {
    expect(expectedCtr(1)).toBe(0.28);
    expect(expectedCtr(2)).toBe(0.15);
    expect(expectedCtr(3)).toBe(0.11);
    expect(expectedCtr(4)).toBe(0.08);
    expect(expectedCtr(2.5)).toBeCloseTo(0.13);
    expect(expectedCtr(10)).toBe(0.03);
    expect(expectedCtr(15)).toBeCloseTo(0.02);
    expect(expectedCtr(40)).toBe(0.005);
    const sample = [1, 1.5, 2, 3, 4.2, 6, 8, 10, 12, 19, 25].map(expectedCtr);
    expect(sample.every((v, i) => i === 0 || v <= sample[i - 1])).toBe(true);
    expect(CTR_CURVE).toHaveLength(10);
  });
  it("scales thresholds with site size", () => {
    expect(thresholds(1000, 100)).toEqual({ minImpressions: 20, minDecayClicks: 10 });
    expect(thresholds(1_000_000, 50_000)).toEqual({ minImpressions: 5000, minDecayClicks: 250 });
  });
  it("keeps missing ranks out of CTR and shared-query estimates, while preserving measured zero clicks", () => {
    const row = { page: "/a", clicks: 0, impressions: 110, position: 2, query: "math" };
    const suggestions = findOpportunities({
      totalImpressions: 600,
      queryPage: [row, ...[0, -1, NaN, Infinity].map((position, i) => ({...row, page: "/b" + i, position}))],
      previousPages: [{ ...row, clicks: 25 }, { ...row, page: "/missing", clicks: 33 }],
      pages: [row],
    });
    expect(suggestions.map(o => [o.kind, o.page, o.gain])).toEqual([["decay", "/a", 25], ["low-ctr", "/a", 16.5]]);
  });
  it("finds each kind of opportunity and sorts by estimated gain", () => {
    const out = findOpportunities({
      totalImpressions: 2000,
      queryPage: [
        { page: "/a", query: "striking", clicks: 5, impressions: 500, position: 8 }, // 500*(0.11-0.01)=50
        { page: "/b", query: "lowctr", clicks: 2, impressions: 400, position: 1.5 }, // CTR 0.5% vs ~21.5%
        { page: "/c", query: "tiny", clicks: 0, impressions: 10, position: 6 }, // below min impressions
        { page: "/d", query: "shared", clicks: 4, impressions: 200, position: 5 },
        { page: "/e", query: "shared", clicks: 1, impressions: 150, position: 9 },
        { page: "/f", query: "top", clicks: 100, impressions: 400, position: 1.2 }, // healthy: nothing
      ],
      pages: [{ page: "/g", clicks: 20, impressions: 900, position: 6 }],
      previousPages: [
        { page: "/g", clicks: 60, impressions: 1000, position: 5 }, // -67%
        { page: "/h", clicks: 15, impressions: 300, position: 5 }, // omitted this period
        { page: "/i", clicks: 5, impressions: 100, position: 5 }, // too small
      ],
    });
    const kinds = out.map((o) => o.kind + ":" + o.page);
    expect(kinds).toContain("striking:/a");
    expect(kinds).toContain("low-ctr:/b");
    expect(kinds).toContain("decay:/g");
    expect(kinds).not.toContain("decay:/h");
    expect(kinds).toContain("cannibal:/d");
    expect(kinds.some((k) => k.endsWith(":/c") || k.endsWith(":/f") || k.endsWith(":/i"))).toBe(false);
    expect(out.map((o) => o.gain)).toEqual([...out.map((o) => o.gain)].sort((a, b) => b - a));
    expect(out[0]).toMatchObject({ kind: "low-ctr", page: "/b" });
    const cannibal = out.find((o) => o.kind === "cannibal")!;
    expect(cannibal.pages).toEqual(["/d", "/e"]);
    expect(cannibal.action).toContain("/d");
    expect(out.find((o) => o.kind === "striking")!.action).toContain("striking");
  });
});

describe("cached report", () => {
  it("makes no network call without credentials", async () => {
    vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", "");
    vi.stubEnv("KITA_SEARCH_CONSOLE_SERVICE_ACCOUNT", "");
    const fetcher = vi.fn();
    expect(await getGscData({ fetcher })).toEqual({ status: "unconfigured" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("uses 28-day windows ending three days ago", () => {
    expect(gscWindows(Date.parse("2026-12-09T10:00:00Z"))).toEqual({
      current: { start: "2026-11-09", end: "2026-12-06" },
      previous: { start: "2026-10-12", end: "2026-11-08" },
    });
  });
  it("fetches, caches for an hour, filters private rows and derives the view", async () => {
    vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", Buffer.from(json).toString("base64"));
    const calls: string[] = [];
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push((init?.method ?? "GET") + " " + url);
      if (url.includes("oauth2")) return Response.json({ access_token: "fixture-token", expires_in: 3600 });
      expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer fixture-token");
      if (url.endsWith("/sitemaps")) return Response.json({ sitemap: [{ path: SITEMAP_INDEX, lastSubmitted: "2026-12-01T00:00:00Z", errors: "0" }] });
      const body = JSON.parse(String(init?.body));
      const dims = (body.dimensions ?? []).join(",");
      const prev = body.startDate === "2026-10-12";
      const rows: Record<string, unknown[]> = {
        "": [{ clicks: prev ? 50 : 100, impressions: 2000, position: 7 }],
        date: [{ keys: ["2026-11-10"], clicks: 4, impressions: 80, position: 7 }, { keys: ["2026-11-09"], clicks: 3, impressions: 70, position: 7 }],
        query: [{ keys: ["חשבון"], clicks: 10, impressions: 100, position: 5 }, { keys: ["me@mail.com"], clicks: 9, impressions: 9, position: 1 }],
        page: [{ keys: [origin + "/learn/a"], clicks: prev ? 60 : 10, impressions: 400, position: 6 }, { keys: [origin + "/admin"], clicks: 5, impressions: 50, position: 2 }],
        "page,query": [{ keys: [origin + "/learn/a", "חשבון"], clicks: 2, impressions: 400, position: 8 }],
      };
      return Response.json({ rows: rows[dims] });
    });
    const now = Date.parse("2026-12-09T10:00:00Z");
    const data = await getGscData({ fetcher, now });
    expect(data.status).toBe("ok");
    expect(calls.filter((c) => c.includes("searchAnalytics"))).toHaveLength(7);
    expect(calls.some((c) => c.includes(encodeURIComponent(origin + "/")))).toBe(true);
    await getGscData({ fetcher, now: now + 30 * 60_000 });
    expect(calls.filter((c) => c.includes("searchAnalytics"))).toHaveLength(7);
    if (data.status !== "ok") return;
    const view = summarizeGsc(data, new Set(["/learn/a"]));
    expect(view.current).toMatchObject({ clicks: 100, impressions: 2000, ctr: 0.05 });
    expect(view.previous.clicks).toBe(50);
    expect(view.daily.map((d) => d.date)).toEqual(["2026-11-09", "2026-11-10"]);
    expect(view.topQueries.map((q) => q.name)).toEqual(["חשבון"]);
    expect(view.topPages.map((p) => p.name)).toEqual(["/learn/a"]);
    expect(view.opportunities.map((o) => o.kind).sort()).toEqual(["decay", "striking"]);
    expect(view.opportunityCoverage).toEqual({ queryPageRows: 1, unrankedRows: 0, previousPages: 1, unmatchedPages: 0 });
    const partial = summarizeGsc({ ...data, pages: [], pageQuery: data.pageQuery.map(r => ({...r, position: 0})) }, new Set(["/learn/a"]));
    expect(partial.opportunityCoverage).toEqual({ queryPageRows: 1, unrankedRows: 1, previousPages: 1, unmatchedPages: 1 });
    expect(partial.opportunities).toEqual([]);
    expect(JSON.stringify(data)).not.toContain("fixture-token");
  });
  it("turns Google failures into a short error state", async () => {
    vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", json);
    const fetcher = vi.fn(async (url: string) =>
      url.includes("oauth2")
        ? Response.json({ access_token: "fixture-token" })
        : Response.json({ error: { code: 403, message: "User does not have sufficient permission for site." } }, { status: 403 }),
    );
    const data = await getGscData({ fetcher });
    expect(data).toMatchObject({ status: "error", message: "Google 403: User does not have sufficient permission for site." });
  });
});

describe("sitemap resubmission", () => {
  const day = 86_400_000, now = Date.parse("2026-12-09T10:00:00Z");
  it("targets the index plus this site's known sitemaps only", () => {
    expect(sitemapTargets([{ path: origin + "/sitemaps/news.xml" }, { path: "https://other.example/sitemap.xml" }, { path: SITEMAP_INDEX }])).toEqual([SITEMAP_INDEX, origin + "/sitemaps/news.xml"]);
  });
  it("is due only when the last submission is a day old", () => {
    expect(resubmitDue([], now)).toBe(true);
    expect(resubmitDue([{ path: SITEMAP_INDEX, lastSubmitted: new Date(now - day + 60_000).toISOString() }], now)).toBe(false);
    expect(resubmitDue([{ path: SITEMAP_INDEX, lastSubmitted: new Date(now - day).toISOString() }], now)).toBe(true);
  });
  it("does nothing without credentials", async () => {
    const fetcher = vi.fn();
    expect(await dailySitemapResubmit({ env: {}, fetcher, now })).toEqual({ status: "unconfigured" });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("resubmits once when due, then throttles", async () => {
    const puts: string[] = [];
    const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("oauth2")) return Response.json({ access_token: "fixture-token" });
      if (init?.method === "PUT") {
        puts.push(url);
        return new Response(null, { status: 204 });
      }
      return Response.json({ sitemap: [{ path: SITEMAP_INDEX, lastSubmitted: new Date(now - 2 * day).toISOString() }] });
    });
    const env = { GSC_SERVICE_ACCOUNT_JSON: json };
    expect(await dailySitemapResubmit({ env, fetcher, now })).toMatchObject({ status: "submitted" });
    expect(puts).toEqual(["https://www.googleapis.com/webmasters/v3/sites/" + encodeURIComponent(origin + "/") + "/sitemaps/" + encodeURIComponent(SITEMAP_INDEX)]);
    expect(await dailySitemapResubmit({ env, fetcher, now: now + 5 * 60_000 })).toEqual({ status: "throttled" });
    expect(puts).toHaveLength(1);
  });
  it("skips when Google already has a fresh submission", async () => {
    const fetcher = vi.fn(async (url: string) =>
      url.includes("oauth2") ? Response.json({ access_token: "t" }) : Response.json({ sitemap: [{ path: SITEMAP_INDEX, lastSubmitted: new Date(now - 3600_000).toISOString() }] }),
    );
    expect(await dailySitemapResubmit({ env: { GSC_SERVICE_ACCOUNT_JSON: json }, fetcher, now })).toEqual({ status: "not-due" });
  });
  it("never throws, even when the network fails", async () => {
    const fetcher = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await dailySitemapResubmit({ env: { GSC_SERVICE_ACCOUNT_JSON: json }, fetcher, now })).toMatchObject({ status: "failed" });
  });
});

it("requests fresh, unfiltered Web totals for the exact selected property and dates", async () => {
  const account = parseServiceAccount(json)!;
  const siteUrl = "sc-domain:kitaalef.com";
  const request = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === account.token_uri) return Response.json({ access_token: "offline", expires_in: 3600 });
    expect(url).toBe("https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Akitaalef.com/searchAnalytics/query");
    expect(JSON.parse(String(init?.body))).toEqual({
      startDate: "2026-12-07", endDate: "2026-12-13", aggregationType: "byProperty", type: "web", dataState: "all",
    });
    return Response.json({ responseAggregationType: "byProperty", rows: [{ clicks: 0, impressions: 8034 }] });
  });
  const result = await searchPropertyTotals({ account, siteUrl }, "2026-12-07", "2026-12-13", request);
  expect(result).toEqual({ clicks: 0, impressions: 8034 });
  expect(request).toHaveBeenCalledTimes(2);
});

it("does not substitute pages, malformed counts or missing rows for property totals", async () => {
  const account = parseServiceAccount(json)!;
  const row = { clicks: 0, impressions: 0 };
  for (const [rows, aggregation] of [
    [[], "byProperty"], [[row], "byPage"], [[row, row], "byProperty"],
    [[{ ...row, keys: ["a"] }], "byProperty"], [[{ ...row, impressions: -2 }], "byProperty"],
    [[{ clicks: 2 }], "byProperty"],
  ]) {
    expect(await searchPropertyTotals({ account, siteUrl: origin + "/" }, "2026-01-01", "2026-01-07",
      async url => Response.json(url === account.token_uri ? { access_token: "offline", expires_in: 3600 }
        : { responseAggregationType: aggregation, rows }))).toBeNull();
  }
});

it("classifies a rejected token separately from a Search Console property denial", async () => {
  const auth = { account: parseServiceAccount(json)!, siteUrl: origin + "/" };
  await expect(searchPropertyTotals(auth,"2026-12-01","2026-12-10",
    async () => Response.json({error:"invalid_grant"},{status:400})))
    .rejects.toMatchObject({ failure: {state:"credentials"} });
  for (const [reason, state] of [["rateLimitExceeded","quota"],["accessNotConfigured","api-disabled"],["forbidden","permission"]]) {
    await expect(searchPropertyTotals(auth,"2026-12-01","2026-12-10",
      async url => url === auth.account.token_uri ? Response.json({access_token:"offline"}) :
        Response.json({error:{errors:[{reason}]}},{status:403})))
      .rejects.toMatchObject({failure:{state}});
  }
});

it("rolls the cached report at Pacific midnight, including summer time and leap day", async () => {
  vi.stubEnv("GSC_SERVICE_ACCOUNT_JSON", json);
  const fetcher = vi.fn(async (url:string) => Response.json(
    url.includes("oauth2") ? {access_token:"fixture-token",expires_in:3600} : {}
  ));
  const now = Date.parse("2026-07-07T06:59:59Z");
  const a = await getGscData({fetcher, now});
  const b = await getGscData({fetcher, now:now + 1000});
  expect(a).toMatchObject({windows:{current:{end:"2026-07-03"}}});
  expect(b).toMatchObject({windows:{current:{end:"2026-07-04"}}});
  expect(gscWindows(Date.parse("2024-03-03T07:59:59Z")).current.end).toBe("2024-02-28");
  expect(gscWindows(Date.parse("2024-03-03T08:00:00Z")).current.end).toBe("2024-02-29");
});

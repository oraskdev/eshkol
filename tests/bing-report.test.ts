import { afterEach, beforeEach, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

const date = "/Date(1796169600000)/";
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("BING_WEBMASTER_API_KEY", "unit-fixture");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function serve(traffic: Response, crawl: Response) {
  const fetcher = vi.fn(async (url: URL) => url.pathname.endsWith("/GetCrawlStats") ? crawl : traffic);
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
}

it("keeps measured zero clicks and impressions when Bing declines its crawl report", async () => {
  const fetcher = serve(Response.json({ d: [{ Date: date, Clicks: 0, Impressions: 21 }] }), new Response(null, { status: 403 }));
  const { bingMetrics } = await import("../src/lib/growth/bing");
  const [first, second] = await Promise.all([bingMetrics(), bingMetrics()]);
  expect(first).toEqual(second);
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(first).toMatchObject({
    status: "configured",
    traffic: { status: "available", rows: [{ Date: "2026-12-02", Clicks: 0, Impressions: 21 }] },
    crawl: { status: "unavailable", rows: [] },
  });
});

it("retains crawl measurements when the traffic response is malformed", async () => {
  serve(Response.json({ d: [{ Date: null }] }), Response.json({ d: [{ Date: "2026-12-02", InIndex: 8 }] }));
  const { bingMetrics } = await import("../src/lib/growth/bing");
  const report = await bingMetrics();
  expect(report).toMatchObject({ traffic: { status: "unavailable" }, crawl: { status: "available", rows: [{ InIndex: 8 }] } });
  if (report.status === "configured") expect(report.crawl.rows[0]).not.toHaveProperty("CrawlErrors");
});

it("distinguishes an empty response from a failed request and avoids calls without a key", async () => {
  const fetcher = serve(Response.json({ d: [] }), new Response("bad gateway", { status: 502 }));
  const { bingMetrics } = await import("../src/lib/growth/bing");
  vi.stubEnv("BING_WEBMASTER_API_KEY", "");
  expect(await bingMetrics()).toEqual({ status: "unconfigured" });
  expect(fetcher).not.toHaveBeenCalled();
  vi.stubEnv("BING_WEBMASTER_API_KEY", "unit-fixture");
  expect(await bingMetrics()).toMatchObject({
    traffic: { status: "available", rows: [] }, crawl: { status: "unavailable", rows: [] },
  });
});

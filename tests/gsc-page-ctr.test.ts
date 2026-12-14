import { expect, it } from "vitest";
import { pageCtrChanges } from "../src/lib/gsc/page-ctr";
import { gscWindows, summarizeGsc } from "../src/lib/gsc/report";

const row = (page: string, clicks: number, impressions: number) => ({ page, clicks, impressions, position: 0 });

it("compares measured zeroes and growing clicks without inferring a rank", () => {
  const report = pageCtrChanges([row("/a", 0, 200), row("/b", 4, 500)], [row("/a", 2, 100), row("/b", 3, 100)]);
  expect(report.comparable).toBe(2);
  expect(report.rows.map(r => r.page)).toEqual(["/b", "/a"]);
  expect(report.rows[0].drop).toBeCloseTo(2.2);
  expect(report.rows[1]).toMatchObject({ extraImpressions: 100, drop: 2, now: { clicks: 0 } });
});

it("ignores duplicate, incomplete, unpaired or invalid rows in either window", () => {
  const a = row("/a", 1, 20);
  for (const invalid of [[], [a, a], [a, row("/a", 2, 30)], [row("/a", 0, 0)], [row("/a", NaN, 30)],
    [row("/a", -1, 70)], [row("/a", 40, 38)], [row("/b", 1, 12)]]) {
    expect(pageCtrChanges(invalid, [a]).comparable).toBe(0);
    expect(pageCtrChanges([a], invalid).comparable).toBe(0);
  }
});

it("requires a strict rise in exposure and a strict fall in rate", () => {
  const previous = ["a", "b", "c"].map(p => row(p, 2, 100));
  expect(pageCtrChanges([row("a", 3, 120), row("b", 4, 200), row("c", 1, 90)], previous))
    .toEqual({ comparable: 3, count: 0, rows: [] });
});

it("limits display after counting and sorting all matching pages", () => {
  const before = Array.from({length: 9}, (_, i) => row("/" + i, 2, 100));
  const report = pageCtrChanges(before.map((r,i) => row(r.page, 0, 110 + i)), before);
  expect(report.count).toBe(9);
  expect(report.rows.map(r => r.extraImpressions)).toEqual([18,17,16,15,14,13]);
});

it("compares only allowlisted public paths, even below the top page cutoff", () => {
  const siteUrl = "https://kitaalef.com";
  const rows = [siteUrl + "/learn/a", siteUrl + "/admin", siteUrl + "/learn/a?token=hidden", "https://example.org/learn/a"]
    .map(url => ({ keys:[url], clicks: 1, impressions: 100, position: 5 }));
  const view = summarizeGsc({
    status:"ok", siteUrl, fetchedAt:Date.now(), windows:gscWindows(), totals:null, previousTotals:null,
    daily:[], queries:[], pageQuery:[], sitemaps:[], previousPages:rows, pages:rows.map(r => ({...r,impressions:200})),
  }, new Set(["/learn/a"]), 0);
  expect(view.topPages).toEqual([]);
  expect(view.pageCtr.rows.map(r => r.page)).toEqual(["/learn/a"]);
  expect(view.pageCtr.comparable).toBe(1);
});

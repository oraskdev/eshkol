import { expect, it } from "vitest";
import { lostImpressions, searchWeeks } from "../src/lib/gsc/visibility";
import { gscWindows, summarizeGsc } from "../src/lib/gsc/report";
import { searchValue } from "../src/lib/gsc/metric";

const window = { start: "2026-10-30", end: "2026-11-26" };
const daily = Array.from({ length: 28 }, (_, i) => ({
  keys: [new Date(Date.UTC(2026, 9, 30 + i)).toISOString().slice(0, 10)],
  clicks: 0, impressions: 10, position: 4,
}));

it("weights positions and rates by impressions across Pacific clock changes", () => {
  const rows = daily.slice();
  rows[0] = { ...rows[0], impressions: 50, position: 2, clicks: 10 };
  rows[1] = { ...rows[1], impressions: 0, position: 0 };
  const weeks = searchWeeks(window, rows.reverse());
  expect(weeks).toHaveLength(4);
  expect(weeks[0]).toEqual({
    start: "2026-10-30", end: "2026-11-05", count: 7,
    totals: { impressions: 100, clicks: 10, position: 3, ctr: 0.1 },
  });
  expect(weeks[3].end).toBe(window.end);
  expect(searchValue("ctr", weeks[3].totals)).toBe("0.00%");
});

it("keeps incomplete weeks and unknown rank distinct from measured zeros", () => {
  const rows = daily.slice(1);
  rows.push(daily[9]);
  rows[13] = { ...rows[13], clicks: 11 };
  rows[22] = { ...rows[22], position: 0.8 };
  const weeks = searchWeeks(window, rows);
  expect(weeks.slice(0, 3).every(w => w.count === 6 && w.totals === null)).toBe(true);
  expect(weeks[3].totals?.impressions).toBe(70);
  expect(searchValue("position", weeks[3].totals)).toBe("—");
  const zero = searchWeeks(window, daily.map(r => ({ ...r, impressions: 0 })))[0];
  expect(zero.totals?.impressions).toBe(0);
  expect(searchValue("ctr", zero.totals)).toBe("—");
});

it("counts all paired pages before limiting losses and excludes ambiguous measurements", () => {
  const previous = Array.from({ length: 10 }, (_, i) => ({
    page: "/learn/" + i, impressions: 100, position: 2, clicks: 2,
  }));
  const current = previous.map((r, i) => ({ ...r, impressions: 101 - i }));
  const changes = lostImpressions(current, previous);
  expect(changes).toMatchObject({ paired: 10, count: 8 });
  expect(changes.rows.map(r => r.lost)).toEqual([8, 7, 6, 5, 4, 3]);
  const a = previous[0];
  for (const rows of [[], [a, a], [{ ...a, clicks: 101 }], [{ ...a, impressions: NaN }], [previous[1]]]) {
    expect(lostImpressions(rows, [a]).paired).toBe(0);
    expect(lostImpressions([a], rows).paired).toBe(0);
  }
});

it("uses allowlisted pages even outside the top list without exposing other URLs", () => {
  const siteUrl = "https://kitaalef.com";
  const rows = [siteUrl + "/learn/a", siteUrl + "/admin", siteUrl + "/learn/a?x=1", "https://example.org/learn/a"]
    .map(url => ({ keys: [url], clicks: 1, impressions: 100, position: 5 }));
  const view = summarizeGsc({
    status: "ok", siteUrl, fetchedAt: Date.now(), windows: gscWindows(), totals: null, previousTotals: null,
    daily: [], queries: [], pageQuery: [], sitemaps: [], previousPages: rows, pages: rows.map(r => ({ ...r, impressions: 10 })),
  }, new Set(["/learn/a"]), 0);
  expect(view.topPages).toEqual([]);
  expect(view.visibility.rows.map(r => r.page)).toEqual(["/learn/a"]);
  expect(view.visibility.paired).toBe(1);
  expect(view.weeks.every(w => !w.totals)).toBe(true);
});

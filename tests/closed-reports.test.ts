import { expect, it } from "vitest";
import { alertSummary, closedWindow, reportSchedule, reportSummary } from "../src/lib/growth/closed-reports";

const now = new Date("2026-12-14T00:00:01Z");
const day = closedWindow("daily", now);
const snapshot = { ...day, collectedAt: now, metrics: {
  completedNewsCycles: 0, published: {news: 7}, editorialLedgerUsd: 0.003405,
  registrations: 1, signals: { view: 3 }, unknown: "private-sentinel",
} };

it("follows UTC boundaries for the two cycles including the year boundary", () => {
  expect(day.key).toBe("daily-2026-12-13");
  expect(closedWindow("weekly", now).key).toBe("weekly-2026-12-07");
  expect(closedWindow("weekly", new Date("2026-12-13T23:59:59Z")).key).toBe("weekly-2026-11-30");
  const [daily, weekly] = reportSchedule(new Date("2027-01-01T02:00:00Z"));
  expect(daily.windows).toHaveLength(7);
  expect(weekly.windows).toHaveLength(4);
  expect(daily.windows[0].key).toBe("daily-2026-12-31");
  expect(weekly.windows[0].key).toBe("weekly-2026-12-21");
  for (const {windows} of [daily, weekly]) windows.slice(1).forEach((w,i) => expect(w.end).toEqual(windows[i].start));
});

it("projects only operational numbers and retains a measured zero and six decimal places", () => {
  expect(reportSummary(day, snapshot)).toEqual({
    state: "complete", label: "2026-12-13", news: 7, magazine: 0, cycles: 0, usd: 0.003405, collected: "2026-12-14 00:00",
  });
});

it("distinguishes no record, wrong date, early collection and malformed data", () => {
  expect(reportSummary(day).state).toBe("missing");
  for (const row of [{...snapshot, end: day.start}, {...snapshot, collectedAt: day.start},
    {...snapshot, period:"weekly"}, {...snapshot, metrics:{published:[], editorialLedgerUsd:Infinity}}])
    expect(reportSummary(day, row).state).toBe("invalid");
  expect(reportSummary(day, {...snapshot, metrics: {published: {news: -2, magazine: 3}, completedNewsCycles: "4"}}))
    .toMatchObject({state: "partial", news:null, magazine:3, cycles:null, usd:null});
  expect(reportSummary(day, {...snapshot, metrics: {completedNewsCycles: 2}})).toMatchObject({news:null, magazine:null});
});

const event = { period:"2026-12-13", measuredAt:now.toISOString(), threshold:5, observed: 10, private:"hidden" };
it("shows historical alert limits, excludes arbitrary fields and protects traffic measurements", () => {
  const r = alertSummary("preview-errors", JSON.stringify(event));
  expect(r).toMatchObject({threshold:5,observed:10});
  expect(JSON.stringify(r)).not.toContain("hidden");
  expect(alertSummary("traffic-drop-pct", JSON.stringify(event))?.observed).toBeNull();
  expect(alertSummary("failed-sources", JSON.stringify({...event,period:"current"}))?.observed).toBe(10);
});
it("rejects unsupported rules, bad dates and non-alert values", () => {
  expect(alertSummary("private", JSON.stringify(event))).toBeNull();
  expect(alertSummary("ledger-usd", "{")).toBeNull();
  for (const bad of [{measuredAt:"invalid"},{period:"current"},{observed:4},{threshold:null}])
    expect(alertSummary("ledger-usd", JSON.stringify({...event,...bad}))).toBeNull();
});

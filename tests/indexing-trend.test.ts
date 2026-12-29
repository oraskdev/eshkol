import { expect, it } from "vitest";
import { indexingTrend } from "../src/lib/growth/indexing-trend";

const now = new Date("2026-12-12T04:00:00Z");
const last = {date:"2026-12-10", updatedAt:new Date("2026-12-10T04:00:00Z"), totalUrls:120, inspected:65, indexed:0};

it("separates a measured zero, an absent day and no inspections", () => {
  const prior = {...last, date:"2026-12-08", updatedAt:new Date("2026-12-08T23:59:00Z"), inspected:0};
  const t = indexingTrend([prior,last],now)!;
  expect(t.stale).toBe(true);
  expect(t.days).toHaveLength(7);
  expect(t.days[0].counts).toMatchObject({indexed:0, uninspected:55});
  expect(t.days[1]).toEqual({date:"2026-12-09", counts:null});
  expect(t.days[2].counts).toMatchObject({indexed:null, uninspected:120});
  expect(indexingTrend([last],new Date(+now-1))?.stale).toBe(false);
});

it("does not turn missing or impossible coverage into a metric", () => {
  expect(indexingTrend([],now)).toBeNull();
  for (const change of [{date:"2026-02-31"},{updatedAt:new Date(+now+1)},{inspected:121},
    {indexed:66},{indexed:-1},{inspected:5.5},{totalUrls:0}]) {
    expect(indexingTrend([{...last,...change}],now)).toBeNull();
  }
});

it("compares only consecutive valid days and distinguishes missing inspections from zero results", () => {
  const prior = { ...last, date: "2026-12-09", totalUrls: 110, inspected: 65, indexed: 8 };
  expect(indexingTrend([prior, last], now)?.comparison).toEqual({
    totalUrls: 10, inspected: 0, indexed: -8, unconfirmed: 8, uninspected: 10,
  });
  for (const day of [{ ...prior, date: "2026-12-08" }, { ...prior, inspected: 7 }]) {
    expect(indexingTrend([last, day], now)?.comparison).toBeNull();
  }
  for (const days of [[{ ...prior, inspected: 0, indexed: 0 }, last], [prior, { ...last, inspected: 0 }]]) {
    expect(indexingTrend(days, now)?.comparison).toMatchObject({
      indexed: null, unconfirmed: null, totalUrls: 10,
    });
  }
});

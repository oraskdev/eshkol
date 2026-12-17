import { expect, it } from "vitest";
import { ga4Comparison } from "../src/lib/growth/ga4-comparison";
import type { GaDay } from "../src/lib/growth/ga4";

function metric(date: string, activeUsers: number): GaDay {
  return { date, state: "visible", counts: { activeUsers, views: activeUsers * 3 } };
}
const check = (rows: GaDay[]) => ga4Comparison(rows, "2026-12-31T22:15:00Z", "Asia/Jerusalem");
const days = [metric("2026-12-30", 0), metric("2027-01-01", 400), metric("2026-12-31", 13),
  metric("2026-12-24", 24), metric("2027-01-02", 900)];

it("compares active users by property calendar day, preserving measured zero and excluding open days", () => {
  const result = check(days)!;
  expect(result.date).toBe("2026-12-31");
  expect(result.comparisons.map(row => row.change)).toEqual([
    { before: 0, after: 13, difference: 13 }, { before: 24, after: 13, difference: -11 },
  ]);
});
it("keeps missing and hidden endpoints unavailable without substituting dates", () => {
  for (const state of ["missing", "suppressed"] as const) {
    const result = check([days[0], days[3], { date: "2026-12-31", state }])!;
    expect(result.comparisons.every(row => row.reason === state && !row.change)).toBe(true);
    const prior = check([days[2], { date: "2026-12-30", state }])!;
    expect(prior.comparisons.map(r => r.reason)).toEqual([state, "outside"]);
  }
});
it("withholds comparisons when no property date has verifiably ended", () => {
  expect(check([days[1]])).toBeNull();
  expect(ga4Comparison(days, "2027-01-01T00:00Z")).toBeNull();
  expect(check([])).toBeNull();
});

it("shows an independent page-view trend when users and views move in opposite directions", () => {
  const latest: GaDay = { date: "2026-12-31", state: "visible", counts: { activeUsers: 13, views: 97 } };
  const result = check([latest, days[3], days[0]])!;
  expect(result.comparisons.map(r=>r.views)).toEqual([
    { before: 0, after: 97, difference: 97 }, { before: 72, after: 97, difference: 25 },
  ]);
  expect(result.comparisons[1].change?.difference).toBe(-11);
});
it("never infers hidden, absent or unavailable page views", () => {
  for (const state of ["missing","suppressed"] as const) {
    const hidden: GaDay = { date: "2026-12-31", state };
    expect(check([days[0],hidden])?.comparisons.map(r=>r.views)).toEqual([null,null]);
    expect(check([days[2],{...hidden,date:"2026-12-30"}])?.comparisons.map(r=>r.views)).toEqual([null,null]);
  }
});

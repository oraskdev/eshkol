import { describe, expect, it } from "vitest";
import { growthPeriod } from "../src/lib/growth/period";
import { clientFamily, trafficChannel } from "../src/lib/growth/signals";

describe("national reporting periods", () => {
  const now = new Date("2026-12-04T11:30:00Z");
  it("compares equal elapsed time for a day still in progress", () => {
    const p = growthPeriod({ d: "1" }, now);
    expect(p.until.toISOString()).toBe(now.toISOString());
    expect(p.priorUntil.toISOString()).toBe("2026-12-03T11:30:00.000Z");
  });
  it("keeps the Google 28-day selection through navigation", () => {
    expect(growthPeriod({ d: "28" }, now)).toMatchObject({
      days: 28, first: "2026-11-07", last: "2026-12-04", query: "d=28", invalid: false,
    });
  });
  it("includes both custom endpoints and compares a complete previous period", () => {
    const p = growthPeriod({ from: "2026-11-27", to: "2026-12-01" }, now);
    expect(p.days).toBe(5);
    expect(p.first).toBe("2026-11-27");
    expect(p.until.toISOString()).toBe("2026-12-02T00:00:00.000Z");
    expect(p.priorUntil).toEqual(p.since);
  });
  it.each(["2026-02-30", "2026-12-05"])("flags invalid or future custom date %s", (to) => {
    expect(growthPeriod({ from: "2026-02-01", to }, now)).toMatchObject({ invalid: true, days: 7 });
  });
});

describe("limited public acquisition dimensions", () => {
  it("only attributes a provider on its real domain or subdomain", () => {
    expect(trafficChannel("chatgpt.com")).toBe("ai-referral");
    expect(trafficChannel("notchatgpt.com")).toBe("referral");
    expect(trafficChannel("www.google.co.il")).toBe("organic-search");
    expect(trafficChannel(null)).toBe("direct-unattributed");
    expect(trafficChannel(null, "cpc")).toBe("paid");
  });
  it("retains only broad device software families", () => {
    expect(clientFamily("Mozilla/5.0 (iPhone) CriOS/130 Safari/600")).toEqual({ browser: "Chrome", os: "iOS" });
  });
});

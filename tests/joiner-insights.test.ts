import { describe, expect, it } from "vitest";
import { decodeEntry, encodeEntry, headerCookies, signupEntryFields } from "@/lib/growth/entry";
import { trafficChannel, utmToken } from "@/lib/growth/signals";
import { channelConversion, NOT_RECORDED, perDay, tally, type JoinerRow } from "@/lib/growth/joiners";

const row = (o: Partial<JoinerRow>): JoinerRow => ({
  createdAt: new Date("2026-12-08T10:00:00Z"), verified: false, active: false, persona: null, signupMethod: null,
  signupAction: null, signupPath: null, signupChannel: null, signupSource: null, signupCampaign: null,
  signupLanding: null, signupDevice: null, signupLocale: null, ...o,
});

describe("utm and channel classification", () => {
  it("keeps only short safe tokens", () => {
    expect(utmToken("Facebook_Group-1")).toBe("facebook_group-1");
    expect(utmToken("a b")).toBe("");
    expect(utmToken("x".repeat(49))).toBe("");
    expect(utmToken(42)).toBe("");
  });
  it("classifies utm-tagged and messaging visits", () => {
    expect(trafficChannel("", "social", "facebook")).toBe("social");
    expect(trafficChannel("", "", "whatsapp")).toBe("messaging");
    expect(trafficChannel("", "cpc", "google")).toBe("paid");
    expect(trafficChannel("", "email", "")).toBe("email");
    expect(trafficChannel("", "", "")).toBe("direct-unattributed");
    expect(trafficChannel("www.google.com")).toBe("organic-search");
  });
});

describe("first-touch entry cookie", () => {
  const e = { channel: "social" as const, source: "facebook", campaign: "olim_dec", landing: "/worksheets" };
  it("round-trips a valid entry", () => {
    expect(decodeEntry(encodeEntry(e))).toEqual(e);
  });
  it("rejects tampered values", () => {
    expect(decodeEntry("bogus|a|b|/learn")).toBeNull();
    expect(decodeEntry(encodeEntry({ ...e, landing: "/admin/growth" }))).toBeNull();
    expect(decodeEntry(encodeEntry({ ...e, source: "Has Space" }))).toBeNull();
    expect(decodeEntry("%E0%A4%A|x|y|z")).toBeNull();
    expect(decodeEntry(undefined)).toBeNull();
  });
  it("builds signup fields without guessing", () => {
    const jar = headerCookies(`a=1; kita_entry=${encodeEntry(e)}; kita_locale=ru`);
    expect(signupEntryFields(jar, "Mozilla/5.0 (iPhone)")).toEqual({
      signupChannel: "social", signupSource: "facebook", signupCampaign: "olim_dec", signupLanding: "/worksheets",
      signupDevice: "mobile", signupLocale: "ru",
    });
    expect(signupEntryFields(headerCookies(null), "")).toEqual({
      signupChannel: null, signupSource: null, signupCampaign: null, signupLanding: null, signupDevice: null, signupLocale: "he",
    });
  });
});

describe("joiners aggregation", () => {
  const rows = [
    row({ signupChannel: "social", verified: true, active: true }),
    row({ signupChannel: "social" }),
    row({ createdAt: new Date("2026-12-06T01:00:00Z") }),
  ];
  it("tallies with explicit not-recorded bucket", () => {
    const t = tally(rows, (r) => r.signupChannel);
    expect(t[0]).toEqual({ name: "social", count: 2, verified: 1, active: 1 });
    expect(t[1].name).toBe(NOT_RECORDED);
  });
  it("zero-fills days", () => {
    expect(perDay(rows, "2026-12-06", "2026-12-08").map((d) => d.count)).toEqual([1, 0, 2]);
  });
  it("computes per-channel conversion inputs", () => {
    const c = channelConversion(rows, [{ bucket: "social", count: 40 }, { bucket: "organic-search", count: 10 }]);
    expect(c.find((x) => x.channel === "social")).toMatchObject({ entries: 40, joiners: 2 });
    expect(c.find((x) => x.channel === "organic-search")).toMatchObject({ entries: 10, joiners: 0 });
  });
});

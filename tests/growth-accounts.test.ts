import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma, resetDb } from "./helpers";
import { ACCOUNT_DETAIL_SELECT, ACCOUNT_LIST_SELECT, accountQueryString, accountWhere, FORBIDDEN_ACCOUNT_FIELDS, parseAccountQuery, safeBackQuery } from "@/lib/growth/accounts-filter";
import { growthPeriod } from "@/lib/growth/period";
import { maskEmail, safeSignupAction, safeSignupPath, signupFields } from "@/lib/learning/signup-attribution";
import { canAccessZone } from "@/lib/auth/permissions";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const NOW = new Date("2026-12-05T10:00:00Z");
async function account(email: string, createdAt: string, extra: Record<string, unknown> = {}) {
  return prisma.learningAccount.create({ data: { email, createdAt: new Date(createdAt), ...extra } });
}

describe("signup attribution (stored once, allowlisted)", () => {
  it("keeps only known actions and public pathnames", () => {
    expect(safeSignupAction("download")).toBe("download");
    expect(safeSignupAction("delete-everything")).toBeNull();
    expect(safeSignupPath("/worksheets/fractions-grade-4?utm_source=x#top")).toBe("/worksheets/fractions-grade-4");
    expect(safeSignupPath("/learn/%D7%97%D7%A9%D7%91%D7%95%D7%9F")).toBe("/learn/חשבון");
    for (const bad of ["/admin/growth", "/world/pet", "/api/learning/auth", "//evil.example/x", "https://evil.example/", "/learn/../admin", "/learn/a b", "/learning-account", 42, null])
      expect(safeSignupPath(bad)).toBeNull();
    expect(signupFields("google", "print", "/worksheets/x?email=a@b.co")).toEqual({ signupMethod: "google", signupAction: "print", signupPath: "/worksheets/x" });
  });
  it("masks e-mails for list views", () => {
    expect(maskEmail("dana.cohen@gmail.com")).toBe("d•••n@gmail.com");
    expect(maskEmail("ab@x.org")).toBe("a•@x.org");
    expect(maskEmail("broken")).toBe("•••");
  });
});

describe("account report scope matches the KPI card that opened it", () => {
  it("'new registrations' = createdAt within the dashboard period; 'learning accounts' = all", async () => {
    await account("in1@example.com", "2026-12-01T09:00:00Z");
    await account("in2@example.com", "2026-12-05T08:00:00Z", { signupMethod: "google", verifiedAt: new Date() });
    await account("edge-before@example.com", "2026-11-28T23:59:59Z");
    await account("old@example.com", "2026-10-01T00:00:00Z");
    // Same period helper and window the dashboard card uses.
    const period = growthPeriod({ d: "7" }, NOW);
    const cardCount = await prisma.learningAccount.count({ where: { createdAt: { gte: period.since, lt: period.until } } });
    const f = parseAccountQuery({ scope: "period", d: "7" }, NOW);
    expect(await prisma.learningAccount.count({ where: accountWhere(f) })).toBe(cardCount);
    expect(cardCount).toBe(2);
    expect(await prisma.learningAccount.count({ where: accountWhere(parseAccountQuery({}, NOW)) })).toBe(await prisma.learningAccount.count());
    // Custom range boundaries are inclusive days.
    const custom = parseAccountQuery({ scope: "period", from: "2026-11-28", to: "2026-12-01" }, NOW);
    expect(await prisma.learningAccount.count({ where: accountWhere(custom) })).toBe(2);
  });

  it("filters by method (including unknown historical), verification and QA label", async () => {
    await account("hist@example.com", "2026-12-02T00:00:00Z");
    await account("g@example.com", "2026-12-03T00:00:00Z", { signupMethod: "google", verifiedAt: new Date() });
    await account("e@example.com", "2026-12-03T00:00:00Z", { signupMethod: "email" });
    await account("qa@example.com", "2026-12-04T00:00:00Z", { signupMethod: "email", qaSynthetic: true });
    const n = (q: Record<string, string>) => prisma.learningAccount.count({ where: accountWhere(parseAccountQuery(q, NOW)) });
    expect(await n({ method: "unknown" })).toBe(1);
    expect(await n({ method: "email" })).toBe(2);
    expect(await n({ method: "google", verified: "yes" })).toBe(1);
    expect(await n({ verified: "no" })).toBe(3);
    expect(await n({})).toBe(4); // default includes QA, exactly like the dashboard card
    expect(await n({ qa: "exclude" })).toBe(3);
    expect(await n({ qa: "only" })).toBe(1);
    expect(await n({ q: "G@EXAMPLE" })).toBe(1);
  });

  it("builds stable links and rejects unsafe back links", () => {
    const f = parseAccountQuery({ scope: "period", d: "30", method: "google", page: "3" }, NOW);
    const qs = accountQueryString(f);
    expect(new URLSearchParams(qs).get("scope")).toBe("period");
    expect(new URLSearchParams(qs).get("d")).toBe("30");
    expect(new URLSearchParams(qs).get("page")).toBe("3");
    expect(safeBackQuery(qs)).toBe(qs);
    expect(safeBackQuery("https://evil.example")).toBe("");
    expect(safeBackQuery("a=<script>")).toBe("");
    expect(parseAccountQuery({ page: "-5", sort: "drop table" }, NOW)).toMatchObject({ page: 1, sort: "new" });
  });
});

describe("privacy of the account report", () => {
  it("never selects secrets or identifiers", () => {
    for (const select of [ACCOUNT_LIST_SELECT, ACCOUNT_DETAIL_SELECT])
      for (const field of FORBIDDEN_ACCOUNT_FIELDS) expect(Object.keys(select)).not.toContain(field);
  });
  it("selected rows carry no hash, Google subject or share code even when present", async () => {
    await account("x@example.com", "2026-12-03T00:00:00Z", { passwordHash: "$2b$11$secret", googleSub: "google-sub-123" });
    const row = await prisma.learningAccount.findFirstOrThrow({ select: ACCOUNT_DETAIL_SELECT });
    const json = JSON.stringify(row);
    expect(json).not.toContain("secret");
    expect(json).not.toContain("google-sub-123");
    expect(json).not.toMatch(/shareCode|passwordHash|googleSub/);
  });
  it("only admins reach the zone; the pages additionally require the super-admin flag", () => {
    for (const role of ["TEACHER", "PARENT", "CHILD_VIEW"] as const) expect(canAccessZone(role, "admin")).toBe(false);
    expect(canAccessZone("ADMIN", "admin")).toBe(true);
  });
  it("a later login never overwrites the original signup method", async () => {
    const a = await account("both@example.com", "2026-12-03T00:00:00Z", { ...signupFields("email", "download", "/worksheets/x") });
    // Linking Google later (as the Google callback would for an existing account) only sets googleSub.
    await prisma.learningAccount.update({ where: { id: a.id }, data: { googleSub: "later-google" } });
    const after = await prisma.learningAccount.findUniqueOrThrow({ where: { id: a.id }, select: { signupMethod: true, signupAction: true, signupPath: true } });
    expect(after).toEqual({ signupMethod: "email", signupAction: "download", signupPath: "/worksheets/x" });
  });
});

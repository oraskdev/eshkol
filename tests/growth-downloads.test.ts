import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { prisma, resetDb } from "./helpers";

const session = vi.hoisted(() => ({ isSuperAdmin: true }));
vi.mock("@/lib/auth/session", () => ({
  requireZone: vi.fn(async (zone: string) => {
    expect(zone).toBe("admin");
    return { userId: "admin-1", isSuperAdmin: session.isSuperAdmin };
  }),
}));

import DownloadsReport from "@/app/(national)/admin/growth/downloads/page";
import { describeItem, downloadReport, DOWNLOAD_ACCOUNT_SELECT, parseDownloadQuery } from "@/lib/growth/downloads";
import { FORBIDDEN_ACCOUNT_FIELDS } from "@/lib/growth/accounts-filter";
import { growthPeriod } from "@/lib/growth/period";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { coloringPages } from "@/lib/learning/coloring";
import { allResources } from "@/lib/learning/catalog";

beforeEach(async () => { session.isSuperAdmin = true; await resetDb(); });
afterAll(() => prisma.$disconnect());

const sheet = allWorksheets()[0], color = coloringPages[0], lesson = allResources()[0];
const WS = "ws-" + sheet.slug, COLOR = "color-" + color.slug, LESSON = lesson.slug;

/** Events are placed relative to today so the default "7 days" period always covers them. */
const ago = (h: number) => new Date(Date.now() - h * 3_600_000);

async function seed() {
  const teacher = await prisma.learningAccount.create({ data: {
    email: "teacher.one@example.com", persona: "מורה", passwordHash: "$2b$11$SECRET-HASH", googleSub: "google-sub-XYZ",
    signupMethod: "google", signupAction: "download", signupChannel: "organic", signupSource: "google", signupLanding: "/worksheets",
  } });
  const parent = await prisma.learningAccount.create({ data: { email: "parent.two@example.com", persona: "הורה", shareCode: "SHARE-CODE-123" } });
  const legacy = await prisma.learningAccount.create({ data: { email: "legacy@example.com", qaSynthetic: true } });
  await prisma.learningSession.create({ data: { accountId: teacher.id, token: "SESSION-TOKEN-HASH", expiresAt: new Date(Date.now() + 3_600_000) } });
  const ev = (accountId: string, slug: string, h: number, kind = "download") => ({ accountId, slug, kind, at: ago(h) });
  await prisma.learningEvent.createMany({ data: [
    ev(teacher.id, WS, 1), ev(teacher.id, WS, 2), ev(teacher.id, COLOR, 3), ev(teacher.id, LESSON, 4),
    ev(parent.id, WS, 5), ev(parent.id, COLOR, 6),
    ev(legacy.id, WS, 7),
    ev(teacher.id, WS, 1, "print"),          // other kinds never count
    ev(parent.id, WS, 24 * 40),               // outside the 7-day period
  ] });
  return { teacher, parent, legacy };
}

describe("download drill-down aggregation", () => {
  it("matches the dashboard card count and groups by item, account, type and persona", async () => {
    const { teacher, parent } = await seed();
    const period = growthPeriod({ d: "7" });
    const card = await prisma.learningEvent.count({ where: { kind: "download", at: { gte: period.since, lt: period.until } } });
    const r = await downloadReport(period, parseDownloadQuery({}));
    expect(r.total).toBe(card);
    expect(r.total).toBe(7);
    expect(r.distinctItems).toBe(3);
    expect(r.distinctAccounts).toBe(3);
    expect(r.topItems[0]).toMatchObject({ slug: WS, title: sheet.title, type: "worksheet", downloads: 4, accounts: 3, href: "/worksheets/" + sheet.slug });
    expect(r.topItems.find((i) => i.slug === COLOR)).toMatchObject({ type: "coloring", downloads: 2, accounts: 2, href: "/coloring/" + color.slug });
    expect(r.topItems.find((i) => i.slug === LESSON)).toMatchObject({ type: "lesson", downloads: 1, accounts: 1, band: lesson.band });
    expect(r.accounts.map((a) => [a.id, a.downloads, a.items])).toEqual([[teacher.id, 4, 3], [parent.id, 2, 2], [expect.any(String), 1, 1]]);
    expect(r.accounts[0].recentItems.map((i) => i.slug)).toEqual([WS, COLOR, LESSON]);
    expect(Object.fromEntries(r.byPersona.map((p) => [p.name, [p.downloads, p.accounts]]))).toEqual({ "מורה": [4, 1], "הורה": [2, 1], "לא נבחר": [1, 1] });
    expect(Object.fromEntries(r.byType.map((p) => [p.name, p.downloads]))).toEqual({ "דף עבודה": 4, "דף צביעה": 2, "שיעור / משאב למידה": 1 });
    expect(r.recent.map((e) => e.item.slug)).toEqual([WS, WS, COLOR, LESSON, WS, COLOR, WS]);
  });

  it("can hide accounts labelled as QA and paginates the recent list", async () => {
    await seed();
    const period = growthPeriod({ d: "7" });
    const r = await downloadReport(period, parseDownloadQuery({ qa: "exclude" }));
    expect(r.total).toBe(6);
    expect(r.distinctAccounts).toBe(2);
    expect((await downloadReport(period, parseDownloadQuery({ page: "2" }))).recent).toEqual([]);
    expect(parseDownloadQuery({ page: "-3", qa: "drop" })).toEqual({ page: 1, qa: "include" });
  });

  it("resolves unknown and article slugs without guessing a link", () => {
    expect(describeItem("no-such-thing")).toMatchObject({ type: "unknown", href: null, title: "no-such-thing" });
    expect(describeItem("news-missing")).toMatchObject({ type: "article", href: null });
    const articles = new Map([["x-y", { slug: "x-y", channel: "magazine", title: "כתבה", status: "PUBLISHED" }]]);
    expect(describeItem("magazine-x-y", articles)).toMatchObject({ title: "כתבה", href: "/magazine/x-y" });
    expect(describeItem("news-x-y", articles)).toMatchObject({ type: "article", href: null });
  });
});

describe("download drill-down access and privacy", () => {
  it("returns 404 for an admin who is not the super admin, before reading data", async () => {
    session.isSuperAdmin = false;
    const spy = vi.spyOn(prisma.learningEvent, "count");
    await expect(DownloadsReport({ searchParams: Promise.resolve({}) })).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("is noindex", async () => {
    const mod = await import("@/app/(national)/admin/growth/downloads/page");
    expect(mod.metadata.robots).toEqual({ index: false, follow: false });
  });

  it("never selects or renders secrets, tokens or full e-mails", async () => {
    for (const field of FORBIDDEN_ACCOUNT_FIELDS) expect(Object.keys(DOWNLOAD_ACCOUNT_SELECT)).not.toContain(field);
    await seed();
    const html = renderToStaticMarkup(await DownloadsReport({ searchParams: Promise.resolve({ d: "7" }) }));
    expect(html).toContain(sheet.title);
    expect(html).toContain("t•••e@example.com");
    expect(html).toContain("לא נשמר");
    expect(html).toContain("חשבונות מחוברים בלבד");
    for (const secret of ["SECRET-HASH", "google-sub-XYZ", "SHARE-CODE-123", "SESSION-TOKEN-HASH", "teacher.one@", "parent.two@", "legacy@", "passwordHash", "googleSub", "shareCode"])
      expect(html).not.toContain(secret);
  });
});

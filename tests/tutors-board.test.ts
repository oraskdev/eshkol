import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma, resetDb } from "./helpers";
import { approvedAds, tutorTotals, decideAd, reviewQueue, submitAd, takeDownAd } from "@/lib/tutors/ads";
import { boardAd, boardCounts, boardOpen, readFilters, searchTutors, sendOpeningNotices, setBoardOpen } from "@/lib/tutors/board";
import { contactTutor, keepReported, reportedAds, reportedCount, reportTutor, tutorPhone } from "@/lib/tutors/contact";
import { tutorMail, type TutorMail } from "@/lib/tutors/mail";
import { EMPTY_AD, type TutorAdData } from "@/lib/tutors/options";
import { parseIntent } from "@/lib/learning/intent";

vi.mock("@/lib/auth/session", () => ({ getAuth: async () => null }));
beforeEach(async () => { await resetDb(); await setBoardOpen(false); });
afterAll(() => prisma.$disconnect());

const consent = { consentVersion: "test", consentAt: new Date(), consentMethod: "form" };
let n = 0;
const account = (email = `user${n++}@example.com`, verified = true) => prisma.learningAccount.create({ data: { email, verifiedAt: verified ? new Date() : null } });
async function tutor(over: Partial<TutorAdData> = {}, row: object = {}) {
  const owner = await account(`tutor${n++}@example.com`);
  const live = { ...EMPTY_AD, name: "מיכל לוי", description: "מלמדת חשבון בסבלנות, עם ניסיון של שמונה שנים בבתי ספר יסודיים ובקבוצות קטנות.", subjects: ["math"], grades: ["3"], places: ["online"], langs: ["he"], ...over };
  return prisma.tutorAd.create({ data: { live, status: "APPROVED", ownerId: owner.id, ...consent, ...row } });
}
const force = async (enabled = true) => {
  await prisma.editorialSetting.upsert({ where: { key: "tutors-open" }, create: { key: "tutors-open", enabled }, update: { enabled } });
  // The remembered answer lasts a minute; ask from later so the test sees the change.
  vi.setSystemTime(Date.now() + 120_000);
};
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); return () => vi.useRealTimers(); });

describe("the list", () => {
  it("filters by subject, grade, city, Zoom, language and price", async () => {
    await tutor({ priceMin: 90, priceMax: 120 });
    await tutor({ subjects: ["english"], grades: ["7"], city: "חיפה", places: ["home"], langs: ["en"], priceMin: 200, priceMax: 200 });
    await tutor({ priceMin: null });
    const count = async (q: Record<string, string>) => (await searchTutors(readFilters(q), { locale: "he", member: false })).total;
    expect(await count({})).toBe(3);
    expect(await count({ subject: "math" })).toBe(2);
    expect(await count({ grade: "7" })).toBe(1);
    expect(await count({ city: "Haifa" })).toBe(1);
    expect(await count({ online: "1" })).toBe(2);
    expect(await count({ lang: "en" })).toBe(1);
    expect(await count({ max: "100" })).toBe(2);
    expect(await count({ subject: "math", grade: "7" })).toBe(0);
  });
  it("ignores unknown or broken filter values", () => {
    expect(readFilters({ subject: "x", grade: "99", lang: "xx", max: "-5", online: "no", city: " " })).toEqual({});
    expect(readFilters({ subject: ["math", "math"], max: "1e9" })).toEqual({});
  });
  it("shows the name and the text only to a signed-in reader, and never an address", async () => {
    const ad = await tutor();
    const out = JSON.stringify([await searchTutors({}, { locale: "he", member: false }), await boardAd(ad.id, false)]);
    expect(out).not.toMatch(/מיכל|מלמדת|@/);
    const [one] = (await searchTutors({}, { locale: "he", member: true })).items;
    expect(one).toMatchObject({ id: ad.id, name: "מיכל לוי" });
    expect(JSON.stringify(one)).not.toContain("@");
  });
  it("leaves out waiting, hidden and test ads, and imported tutors who were not told yet", async () => {
    await tutor({}, { live: undefined, draft: { ...EMPTY_AD, subjects: ["math"] }, status: "PENDING" });
    await tutor({}, { hiddenAt: new Date() });
    const told = await tutor({}, { ownerId: null, contactEmail: "a@example.com" });
    expect((await searchTutors({}, { locale: "he", member: true })).total).toBe(0);
    expect(await boardAd(told.id, true)).toBeNull();
    await prisma.tutorAd.update({ where: { id: told.id }, data: { noticeAt: new Date() } });
    expect((await searchTutors({}, { locale: "he", member: true })).total).toBe(1);
    expect(await boardAd("../../etc", true)).toBeNull();
  });
  it("splits long results into pages without repeating anyone", async () => {
    for (let i = 0; i < 23; i++) await tutor();
    const one = await searchTutors({}, { locale: "he", member: false }), two = await searchTutors({}, { locale: "he", member: false, page: 2 });
    expect([one.items.length, two.items.length, one.pages]).toEqual([20, 3, 2]);
    expect(new Set([...one.items, ...two.items].map((x) => x.id)).size).toBe(23);
    expect((await searchTutors({}, { locale: "he", member: false, page: 99 })).page).toBe(2);
  });
});

describe("contacting a tutor", () => {
  const body = (id: string, over: object = {}) => ({ id, message: "שלום, הבן שלי בכיתה ג׳ וצריך עזרה בכפל ובחילוק.", phone: "", share: true, ...over });
  const sink = () => { const sent: TutorMail[] = []; return { sent, send: async (m: TutorMail) => { sent.push(m); return true; } }; };

  it("sends the parent's details to that tutor only, in the tutor's language", async () => {
    await force();
    const ad = await tutor({}, { locale: "ru" }), parent = await account("parent@example.com"), { sent, send } = sink();
    expect(await contactTutor(parent, body(ad.id, { phone: "050-123-4567" }), send)).toEqual({ status: 201 });
    const owner = await prisma.learningAccount.findUniqueOrThrow({ where: { id: ad.ownerId! } });
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ to: owner.email, locale: "ru", kind: "contact", from: { email: "parent@example.com", phone: "050-123-4567" } });
    const mail = tutorMail(sent[0]);
    expect(mail.text).toContain("parent@example.com");
    expect(mail.text).toContain("בכפל ובחילוק");
    expect(mail.subject).toMatch(/Вам написал родитель/);
  });
  it("asks for a confirmed address, a real message, a valid phone and the tick", async () => {
    await force();
    const ad = await tutor(), parent = await account(), { sent, send } = sink();
    const error = async (over: object, who = parent) => (await contactTutor(who, body(ad.id, over), send)).error;
    expect(await error({}, await account(undefined, false))).toBe("verify");
    expect(await error({ message: "שלום" })).toBe("message");
    expect(await error({ message: "x".repeat(1001) })).toBe("message");
    expect(await error({ message: "בואו לראות את ההצעה שלי באתר https://spam.example" })).toBe("links");
    expect(await error({ phone: "abc" })).toBe("phone");
    expect(await error({ share: "yes" })).toBe("share");
    expect(await error({ id: "nobody" })).toBe("gone");
    const owner = await prisma.learningAccount.findUniqueOrThrow({ where: { id: ad.ownerId! } });
    expect(await error({}, owner)).toBe("own");
    expect(sent).toHaveLength(0);
  });
  it("does nothing while the board is closed", async () => {
    const ad = await tutor(), { sent, send } = sink();
    await force(false);
    expect((await contactTutor(await account(), body(ad.id), send)).status).toBe(404);
    expect((await reportTutor(await account(), { id: ad.id, reason: "details" })).status).toBe(404);
    expect(sent).toHaveLength(0);
  });
  it("allows one message a day to a tutor and ten tutors a day, even in parallel", async () => {
    await force();
    const parent = await account(), { sent, send } = sink(), ads = [];
    for (let i = 0; i < 12; i++) ads.push(await tutor());
    expect((await contactTutor(parent, body(ads[0].id), send)).status).toBe(201);
    expect((await contactTutor(parent, body(ads[0].id), send)).error).toBe("again");
    const rest = await Promise.all(ads.slice(1).map((a) => contactTutor(parent, body(a.id), send)));
    expect(rest.filter((r) => r.status === 201)).toHaveLength(9);
    expect(rest.filter((r) => r.error === "daily")).toHaveLength(2);
    expect(sent).toHaveLength(10);
  });
  it("lets the parent try again when the e-mail could not be sent", async () => {
    await force();
    const ad = await tutor(), parent = await account(), { send } = sink();
    expect(await contactTutor(parent, body(ad.id), async () => false)).toEqual({ status: 503, error: "send" });
    expect(await prisma.tutorContact.count()).toBe(0);
    expect((await contactTutor(parent, body(ad.id), send)).status).toBe(201);
  });
  it("disappears with the parent's account and with the ad", async () => {
    await force();
    const { send } = sink(), a = await tutor(), b = await tutor(), one = await account(), two = await account();
    await contactTutor(one, body(a.id), send);
    await contactTutor(two, body(b.id), send);
    await prisma.learningAccount.delete({ where: { id: one.id } });
    await prisma.tutorAd.delete({ where: { id: b.id } });
    expect(await prisma.tutorContact.count()).toBe(0);
  });
});

describe("a tutor with only a phone number", () => {
  const add = () => tutor({}, { ownerId: null, contactPhone: "+97250" + String(1e7 + n++).slice(1), noticeAt: new Date() });
  it("shows the number only to a confirmed parent who asks, within the daily limit", async () => {
    const ad = await add(), parent = await account();
    await force(false);
    expect((await tutorPhone(parent, { id: ad.id })).status).toBe(404);
    await force();
    expect(await boardAd(ad.id, true)).toMatchObject({ byPhone: true });
    expect(JSON.stringify([await boardAd(ad.id, true), await searchTutors({}, { locale: "he", member: true })])).not.toContain("+972");
    expect(await tutorPhone(await account(undefined, false), { id: ad.id })).toEqual({ status: 403, error: "verify" });
    expect(await tutorPhone(parent, { id: ad.id })).toEqual({ status: 200, phone: ad.contactPhone });
    expect((await tutorPhone(parent, { id: ad.id })).status).toBe(200);
    for (let i = 0; i < 9; i++) expect((await tutorPhone(parent, { id: (await add()).id })).status).toBe(200);
    expect(await tutorPhone(parent, { id: (await add()).id })).toEqual({ status: 429, error: "daily" });
    expect((await tutorPhone(await account(), { id: (await tutor()).id })).status).toBe(404);
  });
});

it("keeps tutors who did not state a grade or language, after those who match", async () => {
  const blank = await tutor({ grades: [], langs: [] }), match = await tutor({ grades: ["3"] });
  await tutor({ grades: ["9"] });
  expect((await searchTutors({ grade: "3", lang: "he" }, { locale: "he", member: false })).items.map((x) => x.id)).toEqual([match.id, blank.id]);
});

describe("reports", () => {
  it("hide an ad after three different accounts, until the super admin decides", async () => {
    await force();
    const ad = await tutor(), first = await account();
    expect((await reportTutor(first, { id: ad.id, reason: "toString" })).error).toBe("reason");
    for (let i = 0; i < 4; i++) await reportTutor(first, { id: ad.id, reason: "details" });
    await reportTutor(await account(), { id: ad.id, reason: "safety" });
    expect(await boardAd(ad.id, false)).not.toBeNull();
    await reportTutor(await account(), { id: ad.id, reason: "safety" });
    expect(await boardAd(ad.id, false)).toBeNull();
    expect(await reportedAds()).toMatchObject([{ id: ad.id, hidden: true, reasons: expect.arrayContaining(["details", "safety"]) }]);
    expect(await keepReported(ad.id)).toBe(true);
    expect(await reportedCount()).toBe(0);
    expect(await boardAd(ad.id, false)).not.toBeNull();
  });
  it("are settled when the ad is taken down or a corrected text is approved", async () => {
    await force();
    const ad = await tutor({}, { hiddenAt: new Date() });
    await prisma.tutorReport.create({ data: { adId: ad.id, accountId: (await account()).id, reason: "details" } });
    await takeDownAd(ad.id, "mismatch");
    expect(await reportedCount()).toBe(0);
    const owner = await prisma.learningAccount.findUniqueOrThrow({ where: { id: ad.ownerId! } });
    await submitAd(owner, { id: ad.id, ad: ad.live, adult: true, accurate: true, consent: true, locale: "he" });
    const [waiting] = await reviewQueue();
    expect((await decideAd(waiting.id, waiting.revision, "approve")).ok).toBe(true);
    expect(await boardAd(ad.id, false)).not.toBeNull();
    expect(await approvedAds()).toHaveLength(1);
  });
});

describe("opening", () => {
  it("needs 30 tutors, 15 of them for first-grade preparation, and can always be closed", async () => {
    for (let i = 0; i < 15; i++) await tutor({ subjects: ["first-grade"] });
    for (let i = 0; i < 14; i++) await tutor();
    expect(await setBoardOpen(true)).toBe(false);
    expect(await boardOpen()).toBe(false);
    await tutor();
    expect((await boardCounts()).ready).toBe(true);
    expect(await setBoardOpen(true)).toBe(true);
    expect(await boardOpen()).toBe(true);
    expect(await setBoardOpen(false)).toBe(true);
    expect(await boardOpen()).toBe(false);
  });
  it("tells once each tutor who asked, and nobody before the opening", async () => {
    const asked = await tutor({}, { openingNotice: true });
    await tutor({}, { openingNotice: true, ownerId: asked.ownerId });
    await tutor();
    const sent: TutorMail[] = [], send = async (m: TutorMail) => { sent.push(m); return true; };
    await force(false);
    expect(await sendOpeningNotices(send, 0)).toBe(0);
    await force();
    expect(await sendOpeningNotices(send, 0)).toBe(1);
    expect(await sendOpeningNotices(send, 0)).toBe(0);
    expect(tutorMail(sent[0]).button?.url).toBe("https://kitaalef.com/tutors");
  });
});

it("returns from Google to a tutor's page and to nothing else under it", () => {
  const to = (url: string) => parseIntent({ action: "account", slug: "tutors", url, scroll: 0 })?.url;
  expect(to("/ru/tutors/cmjk3x9ab0000abcd1234efgh")).toBe("/ru/tutors/cmjk3x9ab0000abcd1234efgh");
  expect(to("/tutors/manage")).toBeUndefined();
  expect(to("/tutors/a/b")).toBeUndefined();
});

describe("national tutor totals", () => {
  it("counts accounts once across ads and keeps unclaimed listings separate", async () => {
    expect(await tutorTotals()).toMatchObject({ accounts: 0, listings: 0, unclaimed: 0 });
    const first = await tutor({ subjects: ["first-grade"] });
    await tutor({}, { ownerId: first.ownerId, status: "PENDING" });
    const unclaimed = await tutor({}, { ownerId: null, contactEmail: "unclaimed@example.com" });
    const unverified = await account(undefined, false);
    await prisma.tutorAd.create({ data: { ...consent, ownerId: unverified.id, draft: EMPTY_AD } });
    const hidden = await tutor({}, { hiddenAt: new Date() });
    const test = await tutor({}, { status: "PENDING" });
    await prisma.learningAccount.update({ where: { id: test.ownerId! }, data: { qaSynthetic: true } });
    expect(await tutorTotals()).toEqual({
      accounts: 3, verifiedAccounts: 2, approvedAccounts: 1, listings: 5,
      unclaimed: 1, live: 3, firstGrade: 1, pending: 1, unverified: 1,
      returned: 0, imported: 1, noticesLeft: 1,
    });
    expect(await boardCounts()).toMatchObject({ tutors: 2, firstGrade: 1, ready: false });
    await prisma.tutorAd.update({ where: { id: unclaimed.id }, data: { ownerId: hidden.ownerId } });
    expect(await tutorTotals()).toMatchObject({ accounts: 3, approvedAccounts: 2, unclaimed: 0 });
    await prisma.tutorAd.deleteMany({ where: { ownerId: first.ownerId } });
    expect(await tutorTotals()).toMatchObject({ accounts: 2, listings: 3, approvedAccounts: 1, firstGrade: 0 });
  });
});

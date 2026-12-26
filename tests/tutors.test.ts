import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma, resetDb } from "./helpers";
import { adByToken, approvedAds, approvedCount, claimByToken, claimImported, decideAd, deleteTutorDataFor, myAds, publicTutorCount, removeByToken, removeMyAd, reviewQueue, submitAd, takeDownAd, tutorTotals } from "@/lib/tutors/ads";
import { searchTutors } from "@/lib/tutors/board";
import { israeliPhone } from "@/lib/tutors/parse";
import { consentDate, phoneTutors, previewImport, readImport, readTable, runImport, sendImportNotices, whatsappNotice } from "@/lib/tutors/import";
import { tutorMail, type TutorMail } from "@/lib/tutors/mail";
import { EMPTY_AD } from "@/lib/tutors/options";

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const ad = {
  ...EMPTY_AD, name: "מיכל", subjects: ["first-grade"], grades: ["k"], city: "נתניה", places: ["home"], langs: ["he", "fr"], priceMin: 120,
  description: "מלמדת קריאה וחשבון דרך משחק, עם ניסיון של שמונה שנים בגני ילדים ובכיתות א׳.",
};
const body = (over: object = {}, extra: object = {}) => ({ ad: { ...ad, ...over }, adult: true, accurate: true, consent: true, locale: "he", ...extra });
const account = (email = "tutor@example.com", verified = true) => prisma.learningAccount.create({ data: { email, verifiedAt: verified ? new Date() : null } });

describe("a tutor's own ad", () => {
  it("is saved only with every mandatory tick and waits for review", async () => {
    const a = await account();
    for (const k of ["adult", "accurate", "consent"]) expect(await submitAd(a, body({}, { [k]: false }))).toEqual({ status: 400, error: "consent" });
    expect(await submitAd(a, body({ description: "קצר" }))).toEqual({ status: 400, error: "description" });
    expect(await submitAd(a, body({}, { channel: "fb-paris", openingNotice: true }))).toEqual({ status: 201 });
    expect(await prisma.tutorAd.findFirst()).toMatchObject({ status: "PENDING", live: null, ownerId: a.id, channel: "fb-paris", openingNotice: true, consentVersion: "tutor-ad-2026-12", consentMethod: "form" });
    expect(await approvedCount()).toBe(0);
    expect(await reviewQueue()).toHaveLength(1);
  });

  it("stays out of the queue until the e-mail address is confirmed", async () => {
    const a = await account("new@example.com", false);
    expect((await submitAd(a, body())).status).toBe(201);
    expect(await reviewQueue()).toHaveLength(0);
    expect((await tutorTotals()).unverified).toBe(1);
    const { id } = await prisma.tutorAd.findFirstOrThrow();
    expect((await decideAd(id, 1, "approve")).ok).toBe(false);
    await prisma.learningAccount.update({ where: { id: a.id }, data: { verifiedAt: new Date() } });
    expect(await reviewQueue()).toHaveLength(1);
  });

  it("keeps the approved version while an edit waits, and refuses to approve unseen text", async () => {
    const a = await account();
    await submitAd(a, body());
    const [seen] = await reviewQueue();
    await submitAd(a, body({ priceMin: 130 }, { id: seen.id }));
    expect((await decideAd(seen.id, seen.revision, "approve")).ok).toBe(false);
    const [now] = await reviewQueue();
    const done = await decideAd(now.id, now.revision, "approve");
    expect(done).toMatchObject({ ok: true, mail: { to: "tutor@example.com", kind: "approved", name: "מיכל" } });
    expect((await decideAd(now.id, now.revision, "approve")).ok).toBe(false);
    await submitAd(a, body({ priceMin: 200 }, { id: seen.id }));
    expect((await approvedAds())[0].live.priceMin).toBe(130);
    const [edit] = await reviewQueue();
    expect(edit.live?.priceMin).toBe(130);
    expect((await decideAd(edit.id, edit.revision, "reject", "because")).ok).toBe(false);
    expect(await decideAd(edit.id, edit.revision, "reject", "mismatch")).toMatchObject({ ok: true, mail: { kind: "rejected", reason: "mismatch" } });
    expect(await myAds(a)).toMatchObject([{ status: "REJECTED", reason: "mismatch", live: true, ad: { priceMin: 200 } }]);
    expect(await takeDownAd(edit.id, "content")).toMatchObject({ ok: true, mail: { kind: "removed" } });
    expect(await approvedCount()).toBe(0);
  });

  it("is limited to three per account, also when sent at the same moment, and belongs to its owner only", async () => {
    const a = await account(), b = await account("other@example.com");
    const sent = await Promise.all([1, 2, 3, 4, 5].map(() => submitAd(a, body())));
    expect(sent.filter((r) => r.status === 201)).toHaveLength(3);
    expect(sent.filter((r) => r.status === 429)).toHaveLength(2);
    const { id } = await prisma.tutorAd.findFirstOrThrow();
    expect((await submitAd(b, body({}, { id }))).status).toBe(404);
    expect(await removeMyAd(b, id)).toBe(false);
    expect(await removeMyAd(a, id)).toBe(true);
    expect(await prisma.tutorAd.count()).toBe(2);
  });

  it("shows the public total only from ten real tutors", async () => {
    for (let i = 0; i < 10; i++) {
      const a = await prisma.learningAccount.create({ data: { email: `t${i}@example.com`, verifiedAt: new Date(), qaSynthetic: i === 0 } });
      await submitAd(a, body());
      const { id } = await prisma.tutorAd.findFirstOrThrow({ where: { ownerId: a.id } });
      await decideAd(id, 1, "approve");
    }
    expect(await publicTutorCount()).toBeNull();
    const a = await account("t10@example.com");
    await submitAd(a, body({ subjects: ["math"] }));
    await decideAd((await prisma.tutorAd.findFirstOrThrow({ where: { ownerId: a.id } })).id, 1, "approve");
    expect(await publicTutorCount()).toBe(10);
    expect(await tutorTotals()).toMatchObject({ live: 10, firstGrade: 9, pending: 0 });
  });
});

const HEAD = "שם לתצוגה,אימייל,טלפון,תחומים,כיתות,עיר,איפה מלמדים,שפות הוראה,מחיר לשעה,תיאור,גיל 18 ומעלה (כן/לא),אישר/ה פרסום (כן/לא),תאריך האישור,איך ניתן האישור";
const line = (email: string, over: Record<number, string> = {}) => {
  const cells = ["דנה", email, "050-0000000", "הכנה לכיתה א; קריאה", "גן חובה; א", "נתניה", "אצל המורה; בזום", "עברית; צרפתית", "120", '"מלמדת קריאה, חשבון וכתיבה דרך משחק, עם ניסיון של שמונה שנים בגני ילדים."', "כן", "כן", "2026-12-20", "וואטסאפ"];
  Object.entries(over).forEach(([i, v]) => (cells[+i] = v));
  return cells.join(",");
};
const file = (...lines: string[]) => "\uFEFF" + [HEAD, ...lines].join("\r\n") + "\r\n";

describe("import of tutors who gave consent", () => {
  it("reads every table format Excel writes", () => {
    expect(readTable('a,b\n"x, ""y""\nz",2')).toEqual([["a", "b"], ['x, "y"\nz', "2"]]);
    expect(readTable("a;b\n1;2")).toEqual([["a", "b"], ["1", "2"]]);
    expect(readTable("a\tb,c\n1\t2")).toEqual([["a", "b,c"], ["1", "2"]]);
    const now = new Date("2026-12-26T12:00:00Z");
    expect(consentDate("26/12/2026", now)?.toISOString()).toBe("2026-12-26T00:00:00.000Z");
    expect(consentDate("5.1.26", now)?.toISOString()).toBe("2026-01-05T00:00:00.000Z");
    for (const bad of ["", "31/02/2026", "2027-05-01", "אתמול", "1/1/1999"]) expect(consentDate(bad, now), bad).toBeUndefined();
  });

  it("accepts the template and explains every row it refuses", () => {
    const { rows } = readImport(file(line("a@example.com"), line("b@example.com", { 10: "לא", 11: "", 12: "", 13: "" }), line("bad"), line("a@example.com"), line("c@example.com", { 3: "בישול", 9: "קצר" }), line("d@example.com", { 9: "מלמדת קריאה וחשבון דרך משחק כבר שמונה שנים בגנים ובכיתות א. 050-1234567" })));
    expect(rows[0]).toMatchObject({ line: 2, problems: [], email: "a@example.com", method: "וואטסאפ", ad: { subjects: ["first-grade", "reading"], grades: ["k", "1"], city: "נתניה", places: ["home", "online"], langs: ["he", "fr"], priceMin: 120 } });
    expect(rows[1].problems).toEqual(["בקובץ כתוב שלא מלאו 18"]);
    expect(rows[1].unconfirmed).toBe(true);
    expect(rows[0].unconfirmed).toBe(false);
    expect(rows[2]).toMatchObject({ problems: [], email: undefined, phone: "+972500000000" });
    expect(rows[3].problems).toEqual(["אותו אימייל מופיע פעמיים בקובץ"]);
    expect(rows[4].problems).toEqual(["לא זוהה תחום מהרשימה"]);
    expect(rows[5]).toMatchObject({ problems: [], ad: { description: "מלמדת קריאה וחשבון דרך משחק כבר שמונה שנים בגנים ובכיתות א." } });
    expect(readImport("שם,אימייל\nא,ב").error).toMatch(/חסרות עמודות: .*תחומים/);
    expect(readImport("").error).toBe("הקובץ ריק.");
  });

  it("adds each tutor once, never the phone number, and leaves other languages for a reader", async () => {
    const ru = line("ru@example.com", { 0: "Анна", 9: '"Учу читать и считать через игру, восемь лет опыта в детских садах и первых классах."' });
    const text = file(line("a@example.com"), ru, line("no@example.com", { 11: "לא" }));
    expect(await runImport(text, true)).toEqual({ added: 2, approved: 1 });
    expect(await runImport(text, true)).toEqual({ added: 0, approved: 0 });
    expect(await approvedCount()).toBe(1);
    expect(await reviewQueue()).toMatchObject([{ imported: true, draft: { name: "Анна" } }]);
    expect(JSON.stringify(await prisma.tutorAd.findMany())).not.toMatch(/050|0000000/);
    expect((await prisma.tutorAd.findFirstOrThrow({ where: { contactEmail: "a@example.com" } })).consentMethod).toBe("import: וואטסאפ");
  });

  it("sends each notice once, and the private link removes the ad for good", async () => {
    await runImport(file(line("a@example.com"), line("b@example.com")), true);
    const mails: TutorMail[] = [];
    const flaky = async (m: TutorMail) => m.to !== "b@example.com" && !!mails.push(m);
    expect(await sendImportNotices(flaky, 0)).toEqual({ sent: 1, left: 1 });
    expect(await sendImportNotices(async (m) => !!mails.push(m), 0)).toEqual({ sent: 1, left: 0 });
    expect(await sendImportNotices(async (m) => !!mails.push(m), 0)).toEqual({ sent: 0, left: 0 });
    expect(mails.map((m) => m.to)).toEqual(["a@example.com", "b@example.com"]);
    const { token } = mails[0];
    expect(tutorMail(mails[0]).button!.url).toBe("https://kitaalef.com/tutors/manage#token=" + token);
    expect((await adByToken(token))?.ad.name).toBe("דנה");
    expect(await adByToken("x")).toBeNull();
    expect(await removeByToken("A".repeat(43))).toBe(false);
    expect(await removeByToken(token)).toBe(true);
    expect(await removeByToken(token)).toBe(false);
    expect((await previewImport(file(line("a@example.com")))).rows[0].known).toBe("ביקש/ה להסיר את הפרטים, לא יתווסף");
    expect(await runImport(file(line("a@example.com")), true)).toEqual({ added: 0, approved: 0 });
    expect(JSON.stringify(await prisma.tutorOptOut.findMany())).not.toContain("example");
  });

  it("goes to the verified account with the same address, and disappears with that account", async () => {
    await runImport(file(line("a@example.com"), line("b@example.com")), true);
    const unproven = await account("a@example.com", false);
    expect(await myAds(unproven)).toEqual([]);
    await prisma.$transaction((tx) => deleteTutorDataFor(tx, unproven.id, unproven.email));
    expect(await prisma.tutorAd.count()).toBe(1);
    const b = await account("b@example.com");
    expect(await myAds(b)).toMatchObject([{ status: "APPROVED", live: true, ad: { name: "דנה" } }]);
    expect((await previewImport(file(line("b@example.com")))).rows[0].known).toBe("כבר נמצא/ת בלוח");
    await claimImported(b);
    await prisma.learningAccount.delete({ where: { id: b.id } });
    expect(await prisma.tutorAd.count()).toBe(0);
  });
});

describe("a file as the owner has it", () => {
  const head = "שם לתצוגה,אימייל,טלפון,תחומים,כיתות,עיר,איפה מלמדים,שפות הוראה,מחיר לשעה,תיאור,גיל 18 ומעלה (כן/לא)";
  const own = (...rows: string[]) => [head, ...rows].join("\r\n");
  const phoneOnly = 'יעל,,050-123-4567,"מתמטיקה, אנגלית","יסודי, חטיבה",חיפה,"בבית המורה, אונליין",,₪120,מלמדת בסבלנות. הכנה לכיתה א. צלצלו 050-1234567,';

  it("keeps what is written, marks nothing it had to guess, and finds first-grade preparation in the text", () => {
    const { rows, error } = readImport(own(phoneOnly, 'דן,dan@example.com,0521234567,מורה לגיטרה,,,,,,,כן', "רון,bad@,0531234567,עברית,גן,יפו,בית התלמיד,,,,", "גל,,0541234567,מתמטיקה,,,,,,,לא", "טל,,123,מתמטיקה,,,,,,,", "בר,,+972 50 123 4567,מתמטיקה,,,,,,,"));
    expect(error).toBeUndefined();
    expect(rows[0]).toMatchObject({ problems: [], phone: "+972501234567", email: undefined, unconfirmed: true, ad: { subjects: ["first-grade", "math", "english"], places: ["home", "online"], langs: [], priceMin: 120 } });
    expect(rows[0].ad!.description).toBe("מלמדת בסבלנות. הכנה לכיתה א");
    expect(rows[1]).toMatchObject({ problems: [], email: "dan@example.com", phone: undefined, ad: { subjects: ["music"], grades: [], places: [], langs: [], city: "", priceMin: null, description: "" } });
    // A wrong address falls back to the phone number.
    expect(rows[2]).toMatchObject({ problems: [], phone: "+972531234567", ad: { subjects: ["hebrew"], grades: ["kg", "k"], places: ["visit"] } });
    expect(rows[3].problems).toEqual(["בקובץ כתוב שלא מלאו 18"]);
    expect(rows[4].problems).toEqual(["מספר הטלפון אינו תקין"]);
    expect(rows[5].problems).toEqual(["אותו טלפון מופיע פעמיים בקובץ"]);
  });
  it("is added only after the owner confirms approval and age for everyone", async () => {
    const text = own(phoneOnly);
    expect(await runImport(text, true)).toMatchObject({ added: 0, error: expect.stringContaining("הסכימו") });
    expect(await prisma.tutorAd.count()).toBe(0);
    expect(await runImport(text, true, true)).toEqual({ added: 1, approved: 1 });
    expect(await runImport(text, true, true)).toEqual({ added: 0, approved: 0 });
    expect((await prisma.tutorAd.findFirstOrThrow()).consentMethod).toBe("import: confirmed by the site owner for the whole file");
  });
  it("tells a phone-only tutor by WhatsApp, and the link lets them remove everything for good", async () => {
    await runImport(own(phoneOnly), true, true);
    const { rows, left } = await phoneTutors();
    expect([left, rows.length, rows[0].mobile]).toEqual([1, 1, true]);
    expect(JSON.stringify(rows)).not.toContain("972");
    // Never told: not on the board and not in the public total.
    expect((await searchTutors({}, { locale: "he", member: true })).total).toBe(0);
    const url = new URL((await whatsappNotice(rows[0].id))!);
    expect(url.origin + url.pathname).toBe("https://wa.me/972501234567");
    const token = /#token=([\w-]{43})$/.exec(url.searchParams.get("text")!)![1];
    expect((await phoneTutors()).left).toBe(0);
    expect((await searchTutors({}, { locale: "he", member: true })).total).toBe(1);
    expect(await adByToken(token)).toMatchObject({ byPhone: true, ad: { name: "יעל" } });
    expect(await removeByToken(token)).toBe(true);
    expect((await previewImport(own(phoneOnly))).rows[0].known).toBe("ביקש/ה להסיר את הפרטים, לא יתווסף");
    expect(JSON.stringify(await prisma.tutorOptOut.findMany())).not.toContain("5012345");
  });
  it("moves to the tutor's own confirmed account, and the number is deleted", async () => {
    await runImport(own(phoneOnly), true, true);
    const token = /#token=([\w-]{43})/.exec(decodeURIComponent((await whatsappNotice((await phoneTutors()).rows[0].id))!))![1];
    expect(await claimByToken(await account("new@example.com", false), token)).toBe(false);
    const me = await account("yael@example.com");
    expect(await claimByToken(me, token)).toBe(true);
    expect(await claimByToken(await account("other@example.com"), token)).toBe(false);
    expect(await myAds(me)).toMatchObject([{ live: true, ad: { name: "יעל" } }]);
    expect(await prisma.tutorAd.count({ where: { contactPhone: { not: null } } })).toBe(0);
  });
  it("reads Israeli numbers only", () => {
    expect(["050-123-4567", "+972 50 1234567", "972501234567", "0501234567"].map(israeliPhone)).toEqual(Array(4).fill("+972501234567"));
    expect(israeliPhone("04-8123456")).toBe("+97248123456");
    for (const bad of ["", "123", "050123456", "+1 212 555 0100", "05012345678"]) expect(israeliPhone(bad), bad).toBeUndefined();
  });
});

it("writes to tutors in their own language", async () => {
  for (const locale of ["ar", "en", "ru"] as const)
    for (const kind of ["approved", "rejected", "removed", "imported"] as const) {
      const m = tutorMail({ to: "x@example.com", locale, name: "Anna", kind, reason: "contact", token: "t", key: "k" });
      expect(m.subject + m.text + (m.button?.label ?? ""), locale + kind).not.toMatch(/[֐-׿]/);
      if (m.button) expect(m.button.url).toContain("https://kitaalef.com/" + locale + "/tutors/");
    }
});

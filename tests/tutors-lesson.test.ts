import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma, resetDb } from "./helpers";
import { BOARD_KEY, boardOpen, tutorsFor } from "@/lib/tutors/board";
import { bandGrades, lessonNeed } from "@/lib/tutors/lesson";
import { EMPTY_AD, SUBJECT_KEYS, type TutorAdData } from "@/lib/tutors/options";
import { editorialSnapshotLessons, resources } from "@/lib/learning/catalog";

describe("what a lesson looks for", () => {
  it("reads every grade band used by the lessons", () => {
    expect(bandGrades("ג׳")).toEqual(["3"]);
    expect(bandGrades("ג")).toEqual(["3"]);
    expect(bandGrades("ד׳–ו׳")).toEqual(["4", "5", "6"]);
    expect(bandGrades("י׳–י״ב")).toEqual(["10", "11", "12"]);
    expect(bandGrades("ט׳–יב׳")).toEqual(["9", "10", "11", "12"]);
    expect(bandGrades("גן 5–6")).toEqual(["k"]);
    expect(bandGrades("גן 3–4")).toEqual(["kg"]);
    expect(bandGrades("אקדמיה")).toEqual(["adult"]);
    expect(bandGrades("התאמת הגיל בבדיקה")).toEqual([]);
    for (const r of [...resources, ...editorialSnapshotLessons]) if (/^(?:[א-ת]|גן)/.test(r.band) && r.band.length < 9) expect(bandGrades(r.band), r.band).not.toEqual([]);
  });
  it("matches the subject, and first-grade preparation in the year before school", () => {
    const need = (subject: string, band = "ד׳–ו׳") => lessonNeed({ subject, band })?.subjects;
    expect(need("מתמטיקה")).toEqual(["math"]);
    expect(need("אלגברה וגאומטריה")).toEqual(["math"]);
    expect(need("מדעי המחשב")).toEqual(["computers"]);
    expect(need("מדעים")).toEqual(["science"]);
    expect(need("מדעי כדור הארץ")).toEqual(["science"]);
    expect(need("אנגלית והבנת הנקרא")).toEqual(["english"]);
    expect(need("עברית והבנת הנקרא")).toEqual(["hebrew", "reading"]);
    expect(need("חשבון", "גן 5–6")).toEqual(["first-grade", "math"]);
    for (const none of ["גאוגרפיה וקריאת מפות", "כלכלה", "בטיחות בדרכים", "אמנות חזותית", "קריאה אקדמית ושיטות מחקר", "חגים ומועדים"]) expect(need(none), none).toBeUndefined();
  });
  it("covers most lessons and only with real tutor subjects", () => {
    const all = [...resources, ...editorialSnapshotLessons], found = all.map(lessonNeed).filter((n) => n !== null);
    expect(found.length / all.length).toBeGreaterThan(0.7);
    expect(found.every((n) => n.subjects.every((k) => SUBJECT_KEYS.includes(k)))).toBe(true);
  });
});

describe("tutors shown on a lesson", () => {
  beforeEach(resetDb);
  afterAll(() => prisma.$disconnect());
  const consent = { consentVersion: "test", consentAt: new Date(), consentMethod: "form" };
  const add = (over: Partial<TutorAdData>, row: object = {}) => {
    const ad = { ...EMPTY_AD, name: "שם סודי", description: "תיאור סודי", subjects: ["math"], grades: ["3"], places: ["online"], langs: ["he"], ...over };
    return prisma.tutorAd.create({ data: { live: ad, status: "APPROVED", ...consent, ...row } });
  };
  const need = { subjects: ["math" as const], grades: ["3" as const, "4" as const] };

  it("needs an approved ad with both the subject and the grade", async () => {
    await add({ priceMin: 90 });
    await add({ grades: ["8"] });
    await add({ subjects: ["english"] });
    await prisma.tutorAd.create({ data: { draft: { ...EMPTY_AD, subjects: ["math"], grades: ["3"] }, status: "PENDING", ...consent } });
    const qa = await prisma.learningAccount.create({ data: { email: "qa@example.com", qaSynthetic: true } });
    await add({}, { ownerId: qa.id });
    expect((await tutorsFor(need, "he")).map((x) => x.priceMin)).toEqual([90]);
  });
  it("gives no name, description or id", async () => {
    await add({ city: "חיפה" }, { contactEmail: "secret@example.com", noticeAt: new Date() });
    const [one] = await tutorsFor(need, "he");
    expect(Object.keys(one).sort()).toEqual(["city", "grades", "langs", "places", "priceMax", "priceMin", "subjects"]);
    expect(JSON.stringify(one)).not.toMatch(/סודי|secret/);
  });
  it("puts the page's language first, shows three at most and rotates by day", async () => {
    for (let i = 0; i < 6; i++) await add({ priceMin: 100 + i });
    await add({ langs: ["ru"], priceMin: 50 });
    const day = (n: number) => tutorsFor(need, "ru", new Date(Date.UTC(2027, 0, n)));
    const first = await day(1);
    expect(first).toHaveLength(3);
    expect(first[0].priceMin).toBe(50);
    expect(await day(1)).toEqual(first);
    const others = new Set((await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(day))).flatMap((x) => x.slice(1).map((y) => y.priceMin)));
    expect(others.size).toBeGreaterThan(2);
  });
  it("stays closed until the owner opens the board", async () => {
    const now = Date.now() + 1e9;
    expect(await boardOpen(now)).toBe(false);
    await prisma.editorialSetting.create({ data: { key: BOARD_KEY, enabled: true } });
    expect(await boardOpen(now + 1000)).toBe(false);
    expect(await boardOpen(now + 61_000)).toBe(true);
    await prisma.editorialSetting.delete({ where: { key: BOARD_KEY } });
    expect(await boardOpen(now + 200_000)).toBe(false);
  });
});

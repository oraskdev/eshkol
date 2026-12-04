import { afterAll, expect, it } from "vitest";
import { PrismaClient } from "@prisma/client";
import { refreshEditorialLibrary } from "../src/lib/learning/load-editorial";
import {
  allResources,
  findResource,
  resources,
} from "../src/lib/learning/catalog";
import {
  allWorksheets,
  findWorksheet,
  worksheets,
} from "../src/lib/learning/worksheet-catalog";
import { allPublicPaths } from "../src/lib/public-site";
import { editorialPublic } from "../src/lib/learning/editorial-supplement";
import { editorialSolutions } from "../src/lib/learning/editorial-solutions";
import {
  verifiedWorksheetSlots,
  validateBlindAnswers,
} from "../scripts/editorial/learning-author";
const db = new PrismaClient();
afterAll(() => db.$disconnect());
it("refreshes real public resource URLs while keeping the pedagogical keys server-side, including withdrawal", async () => {
  const slug = "test-library-lesson",
    sSlug = "test-library-sheet";
  const lesson = { ...resources[0], slug },
    w = { ...worksheets[0], topic: slug, slug: sSlug };
  try {
    await db.editorialLearningUnit.create({
      data: {
        slug,
        lesson: { ...lesson },
        worksheets: [w],
        practice: ["שאלה פרטים", "מפתח סודי לבדיקה", "ב", "ג", "הסבר לתשובה"],
        answers: {
          [sSlug]: [
            { prompt: "שאלה", answer: "מפתח סודי לבדיקה", why: "נימוק" },
          ],
        },
        proof: { test: true },
      },
    });
    await refreshEditorialLibrary();
    expect(findResource(slug)?.slug).toBe(slug);
    expect(allResources()).toContainEqual(lesson);
    expect(findWorksheet("ws-" + sSlug)?.slug).toBe(sSlug);
    expect(allWorksheets()).toContainEqual(w);
    expect(allPublicPaths()).toContain("/worksheets/" + sSlug);
    expect(JSON.stringify(editorialPublic())).not.toContain("מפתח סודי לבדיקה");
    expect(editorialSolutions().answers[sSlug][0].answer).toBe(
      "מפתח סודי לבדיקה",
    );
  } finally {
    await db.editorialLearningUnit.deleteMany({ where: { slug } });
    await refreshEditorialLibrary();
  }
  expect(findResource(slug)).toBeUndefined();
  expect(allPublicPaths()).not.toContain("/worksheets/" + sSlug);
});
it("requires the reviewer to solve every worksheet task and the quiz without a key", () => {
  const draft = {
    quiz: { correct: "ארבע" },
    sheets: [
      { tasks: [{ answer: "7" }, { answer: "6" }, { answer: "5" }] },
      { tasks: [{ answer: "א" }, { answer: "ב" }, { answer: "ג" }] },
    ],
  } as Parameters<typeof validateBlindAnswers>[0];
  const review = {
    suitable: true,
    original: true,
    supported: true,
    distinct: true,
    complete: true,
    quizAnswer: "ארבע",
    answers: [
      ["7", "6", "5"],
      ["א", "ב", "ג"],
    ],
    explanation:
      "An independent calculation and reading of every prompt verified all six responses.",
  };
  expect(validateBlindAnswers(draft, review).answers[0][1]).toBe("6");
  expect(() =>
    validateBlindAnswers(draft, {
      ...review,
      answers: [
        ["7", "9", "5"],
        ["א", "ב", "ג"],
      ],
    }),
  ).toThrow();
  expect(
    verifiedWorksheetSlots(draft, {
      ...review,
      answers: [
        ["7", "9", "5"],
        ["א", "ב", "ג"],
      ],
    }),
  ).toEqual([1]);
  expect(() =>
    verifiedWorksheetSlots(draft, { ...review, quizAnswer: "שלוש" }),
  ).toThrow();
  expect(() =>
    verifiedWorksheetSlots(draft, { ...review, supported: false }),
  ).toThrow();
  expect(() =>
    validateBlindAnswers(draft, { ...review, distinct: false }),
  ).toThrow();
});

it("accepts a reading witness only when the supplied passage contains the exact quotation once", async () => {
  const { containsUniqueQuotation } = await import(
    "../scripts/editorial/learning-discovery"
  );
  const passage = "החלון הקטן היה פתוח. התריס לידו נשאר סגור.";
  expect(containsUniqueQuotation(passage, "החלון הקטן")).toBe(true);
  expect(containsUniqueQuotation(passage, "הדלת הקטנה")).toBe(false);
  expect(containsUniqueQuotation(passage + " " + passage, "החלון הקטן")).toBe(
    false,
  );
});

it("publishes and withdraws a reviewed standalone worksheet without exposing its answers or duplicating its parent lesson", async () => {
  const slug = "test-standalone-paper";
  const lesson = resources[0];
  const worksheet = { ...worksheets[0], topic: lesson.slug, slug };
  const answers = [
    { prompt: "שאלה", answer: "תשובה פרטית לניסוי", why: "הסבר" },
  ];
  try {
    await db.editorialPrintable.create({
      data: {
        slug,
        topic: lesson.slug,
        purpose: "test",
        worksheet,
        answers,
        proof: { test: true },
      },
    });
    await refreshEditorialLibrary();
    expect(allResources().filter((r) => r.slug === lesson.slug)).toHaveLength(
      1,
    );
    expect(allPublicPaths()).toContain("/worksheets/" + slug);
    expect(findWorksheet("ws-" + slug)).toEqual(worksheet);
    expect(JSON.stringify(editorialPublic())).not.toContain(answers[0].answer);
    expect(editorialSolutions().answers[slug]).toEqual(answers);
  } finally {
    await db.editorialPrintable.deleteMany({ where: { slug } });
    await refreshEditorialLibrary();
  }
  expect(findWorksheet("ws-" + slug)).toBeUndefined();
  expect(editorialSolutions().answers[slug]).toBeUndefined();
});

it("holds an entire standalone worksheet on an ambiguous task, missing premise or wrong literal answer", async () => {
  const { checkPaperAnswers } = await import(
    "../scripts/editorial/print-author"
  );
  const paper = {
    tasks: [{ answer: "3" }, { answer: "א" }, { answer: "11" }],
  } as Parameters<typeof checkPaperAnswers>[1];
  const check = {
    ready: true,
    distinct: true,
    selfContained: true,
    one: "3",
    two: "א",
    three: "11",
    report: "All three problems can be reconstructed independently.",
  };
  expect(checkPaperAnswers(check, paper)).toBe(check.report);
  for (const wrong of [
    { ready: false },
    { distinct: false },
    { selfContained: false },
    { three: "9" },
  ])
    expect(() => checkPaperAnswers({ ...check, ...wrong }, paper)).toThrow();
});

it("recomputes the blind reader's quantitative work and rejects unsupported or incorrect calculations", async () => {
  const { verifiedCalculation: v } = await import(
    "../scripts/editorial/numeric-proof"
  );
  expect(v("12", "9 5 - 3 *", "חשבו")).toBe(true);
  expect(v("1/4", "2 8 /", "חשבו")).toBe(true);
  expect(v("12", "12", "חשבו")).toBe(false);
  expect(v("12", "9 7 - 3 *", "חשבו")).toBe(false);
  expect(v("4", "9 0 /", "חשבו")).toBe(false);
  expect(v("4", "copy:4", "כמה צלעות יש לריבוע?")).toBe(false);
  expect(v("3", "copy:3", "העתיקו את המספר 3")).toBe(true);
  expect(v("א", "", "בחרו באות")).toBe(true);
});

it("loads every distinct curriculum brief and keeps a teaching method and transfer check on each original lesson", async () => {
  const { briefs } = await import("../scripts/editorial/learning-author");
  const queue = briefs();
  expect(queue.length).toBeGreaterThan(180);
  expect(new Set(queue.map((b) => b.slug)).size).toBe(queue.length);
  expect(resources.every((r) => r.method?.trim() && r.pitfall?.trim())).toBe(
    true,
  );
});

it("ties an arithmetic audit to the exact published questions and answer explanations", async () => {
  const { historicalCheckKey } = await import(
    "../scripts/editorial/numeric-backfill"
  );
  const p = {
    worksheet: worksheets[0],
    tasks: [{ prompt: "כמה?", answer: "7", why: "הסבר" }],
  };
  expect(historicalCheckKey(p)).toBe(historicalCheckKey({ ...p }));
  expect(
    historicalCheckKey({ ...p, tasks: [{ ...p.tasks[0], answer: "8" }] }),
  ).not.toBe(historicalCheckKey(p));
  expect(
    historicalCheckKey({
      ...p,
      worksheet: { ...p.worksheet, method: "changed" },
    }),
  ).not.toBe(historicalCheckKey(p));
});

it("prints the same labelled alternatives seen by the blind solver and rejects an unsupported quotation", async () => {
  const { prepareAuthoredPaper } = await import(
    "../scripts/editorial/print-author"
  );
  const why =
    "אפשר להסיק את התשובה ישירות מתוך המספרים והפרטים שמופיעים בדף העבודה.";
  const source = {
    title: "בודקים הזמנה לשיעור",
    intro: "תרגיל עצמאי שבו בודקים שלושה פרטים בהזמנה שהכינה קבוצת הלימוד.",
    method:
      "בהזמנה כתוב ״באולם המזרחי״. בארבע השורות הראשונות יש שלושה כיסאות בכל שורה. הקבוצה תיפגש במקום הרשום.",
    tasks: [
      {
        kind: "number",
        stem: "כמה כיסאות נמצאים בארבע השורות יחד?",
        a: "",
        b: "",
        c: "",
        answer: "12",
        why,
      },
      {
        kind: "choice",
        stem: "איזה פרט מאפשר להגיע לחדר שהוזמן?",
        a: "מספר הכיסאות",
        b: "שם האולם",
        c: "צבע החלון",
        answer: "B",
        why,
      },
      {
        kind: "quotation",
        stem: "באיזה ביטוי מציינים בהזמנה את המקום?",
        a: "",
        b: "",
        c: "",
        answer: "באולם המזרחי",
        why,
      },
    ],
  };
  const paper = prepareAuthoredPaper(source);
  expect(paper.tasks[1]).toMatchObject({
    answer: "ב",
    prompt: expect.stringContaining("ב. שם האולם"),
  });
  expect(paper.tasks[2].prompt).toContain("העתיקו");
  expect(() =>
    prepareAuthoredPaper({
      ...source,
      tasks: [
        source.tasks[0],
        source.tasks[1],
        { ...source.tasks[2], answer: "בתחנה" },
      ],
    }),
  ).toThrow("missing");
});

it("checks Arabic teaching prose for overlap and identifies the passage to rewrite", async () => {
  const { checkOriginalLearningText } = await import(
    "../scripts/editorial/learning-author"
  );
  const original =
    "وضعت المعلمة ثلاث بطاقات على الطاولة ثم طلبت من الأطفال ترتيب البطاقات بحسب موقعها من النافذة";
  expect(() =>
    checkOriginalLearningText(
      ["ابحثوا في الخريطة عن موقع المدرسة", original],
      [original],
    ),
  ).toThrow(/passage 2 overlaps/);
  expect(() =>
    checkOriginalLearningText(
      ["قرأ سامر إعلان الرحلة وبحث عن موعد العودة ومكان تجمع المشاركين"],
      [original],
    ),
  ).not.toThrow();
});

it("recomputes quantities in the timetable, map, measurement and music papers", async () => {
  const { default: keys } = await import(
    "../src/lib/learning/worksheet-answers.json"
  );
  const answers = (slug: keyof typeof keys) => keys[slug].map((r) => r.answer);
  const peak = (a: number[]) => Math.max(...a);
  const climb = (a: number[]) =>
    a.reduce((n, h, i) => n + (i ? Math.max(0, h - a[i - 1]) : 0), 0);
  const a = [100, 170, 150, 210, 120],
    b = [100, 195, 190, 200, 120];
  expect(answers("map-pass-saddle")).toEqual([
    peak(a) < peak(b) ? "א" : "ב",
    String(climb(a)),
    String(climb(a) - climb(b)),
  ]);
  const common = Array.from({ length: 31 }, (_, i) => i).filter(
    (t) => t % 4 === 0 && t >= 2 && (t - 2) % 6 === 0,
  );
  expect(answers("bells-first-offset")).toEqual([
    String(2 + 6),
    ...common.slice(0, 2).map(String),
  ]);
  const distances = [5 / 12, 7 / 10].map((s) =>
    Math.round(Math.abs(s - 1 / 2) * 60),
  );
  expect(answers("fraction-distance-half")).toEqual([
    ...distances.map(String),
    distances[0] < distances[1] ? "א" : "ב",
  ]);
  expect(answers("cooling-irregular-samples")).toEqual(
    [(68 - 60) / 2, (60 - 48) / 6, (68 - 48) / 8].map(String),
  );
  expect(answers("reservoir-derivative-unit")).toEqual([
    String((27 - 24) / (16 - 10)),
    String(((27 - 24) / (16 - 10)) * 60),
    "לא",
  ]);
  const pairs = Array.from({ length: 12 }, (_, c) =>
    Array.from({ length: 12 }, (_, d) => [c, d]),
  ).flat();
  const [cube, disc] = pairs.find(([c, d]) => c + 2 * d === 11 && c + d === 7)!;
  expect(answers("redundant-balance-row")).toEqual(
    [22 / 11, disc, cube * 3].map(String),
  );
  expect(answers("borrower-row-column")).toEqual([
    String(4 + 8),
    String((100 * 8) / (2 + 8)),
    "לא",
  ]);
  const start = 23 * 60 + 42,
    end = start + 35;
  expect(answers("night-shift-log")).toEqual([
    String(1440 - start),
    "00:" + String(end % 60),
    end + 13 >= 1440 ? "שלישי" : "שני",
  ]);
});

it("binds the approved arithmetic editions to real resource slugs, unchanged public evidence and executable checks", async () => {
  const { reviewedCorrections, checkedRevision, reviewedEditionId } =
    await import("../scripts/editorial/checked-revisions");
  const { createHash } = await import("node:crypto");
  for (const [path, sheet] of reviewedCorrections) {
    expect(path).toBe("/worksheets/" + sheet.slug);
    expect(sheet.topic).toMatch(/^[a-z][a-z0-9-]+$/);
    const original = {
      slug: sheet.slug,
      topic: sheet.topic,
      title: sheet.title,
      intro: "נוסח לבדיקה",
      method: "הוראת בדיקה",
      band: "בדיקה",
      level: "יישום",
      preview: "",
    };
    const sourceSha256 = createHash("sha256")
      .update(JSON.stringify([original.title, original.intro, original.method]))
      .digest("hex");
    const revision = { ...sheet, sourceSha256 };
    expect(checkedRevision(revision, original).arithmetic).toHaveLength(3);
    expect(() =>
      checkedRevision(revision, {
        ...original,
        topic: "/learn/" + sheet.topic,
      }),
    ).toThrow(/edition changed/);
    expect(() =>
      checkedRevision(revision, { ...original, method: "עריכה חדשה" }),
    ).toThrow(/edition changed/);
    expect(reviewedEditionId(revision)).not.toBe(
      reviewedEditionId({ ...revision, method: revision.method + " אחר" }),
    );
  }
});

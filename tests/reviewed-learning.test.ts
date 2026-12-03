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

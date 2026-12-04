import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import worksheets from "../src/lib/learning/worksheet-index.json";
import questions from "../src/lib/learning/additional-questions.json";

function verify(slug: keyof typeof answers, expected: string[]) {
  const sheet = worksheets.find(row => row.slug === slug)!;
  expect(sheet.preview).toBe(answers[slug][0].prompt);
  expect(answers[slug].map(task => task.answer)).toEqual(expected);
  expect(answers[slug].every(task => task.why.length >= 24)).toBe(true);
}

it("ties story revision to a chosen action, prior clue and witness access", () => {
  verify("story-choice-train-platform", ["קופסה","א","לא"]);
  verify("missing-sound-story-clue", ["א","לפני","תיבה"]);
  verify("two-narrators-one-scratch", ["תום","ב","לא"]);
  expect(questions["grade-three-story-with-a-choice"][1]).toContain("קופסת פח");
});

it("requires summaries to retain source limits and conserve which group did what", () => {
  verify("summary-rainy-route", ["שלולית","מזרחי","לא"]);
  verify("summary-shelf-two-versions", ["א","צבע","תוצאות חיפוש"]);
  verify("summary-shared-and-specific", ["שימוש בשאריות","סימניות","לא"]);
  expect(questions["grade-four-summary-without-inventing"][1]).toContain("פינה להחלפת ספרים");
});

it("separates a proposal, supporting reason, evidence and future test", () => {
  verify("claim-boardgame-turn", ["א","ד","לא"]);
  verify("argument-about-noisy-rehearsal", ["רעש","א","לא"]);
  const total=24, asked=3;
  verify("argument-evidence-three-ballots", [asked < total/2 ? "א" : "ב", String(total-asked), "הצעה"]);
  expect(questions["grade-four-claim-supported-by-reason"][1]).toContain("להתייבש");
});

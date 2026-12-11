import { expect, it } from "vitest";
import { hasVerifiedWorksheetTask } from "../src/lib/editorial/verified-worksheet-tasks";
import answers from "../src/lib/learning/worksheet-answers.json";

const slug = "puppet-door-words";
const first = answers[slug][0];

it("binds each print review to the exact worksheet, prompt, solution and reasoning", () => {
  expect(hasVerifiedWorksheetTask(slug, first)).toBe(true);
  expect(hasVerifiedWorksheetTask("unreviewed-copy", first)).toBe(false);
  for (const field of ["prompt", "answer", "why"] as const) {
    expect(hasVerifiedWorksheetTask(slug, { ...first, [field]: first[field] + " תיקון" })).toBe(false);
  }
});

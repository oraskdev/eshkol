import { expect, it } from "vitest";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import displacement from "../src/lib/learning/displacement-practice.json";

it("retains the published displacement sets and returns no practice for unknown lessons", () => {
  for (const [slug, exercises] of Object.entries(displacement)) {
    expect(measurementPractice(slug)).toEqual(exercises);
  }
  expect(measurementPractice("toString")).toEqual([]);
});

it("recovers the twelve measurement answers from the given quantities", () => {
  const answers = (slug: string) => measurementPractice(slug).map(row => row.answer);
  expect(answers("mass-without-container")).toEqual(
    [(84 - 12) / 12, 560 - 425, 326 - 180 / 2, 610 - 380].map(n => n + " גרם"),
  );
  expect(answers("paper-stack-thickness")).toEqual([
    (18 - 3) / 150 + " מ״מ", 9 / 0.12 + " גיליונות",
    (6 / 40 - 10 / 100).toFixed(2) + " מ״מ", 1 / 200 + " מ״מ",
  ]);
  expect(answers("graduated-jug-intervals")).toEqual(
    [200 + 2 * (300 - 200) / 5, 450 - 2 * 80, 650 - (600 - 25), (350 - 200) / 3].map(n => n + " מ״ל"),
  );
});

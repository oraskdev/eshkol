import { expect, it } from "vitest";
import { evaluateTool, findTool } from "../src/lib/learning/tool-catalog";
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

it("checks length units, uncovered intervals, overlaps and reversed ruler readings", () => {
  expect(measurementPractice("grade-one-repeat-a-length-unit").map(row => row.answer)).toEqual([
    (4 * 2) + " משבצות", (5 + 1) + " כרטיסים", (3 * 3 - 1) + " משבצות", (6 / 2) + " כרטיסים גדולים",
  ]);
  expect(measurementPractice("offset-ruler-length").map(row => row.answer)).toEqual([
    (11 - 4) + " ס״מ", "סימון " + (6 + 12 - 15), ((12 - 2) - (16 - 8)) + " ס״מ", ((17 - 8) - (8 - 3)) + " ס״מ",
  ]);
});

it("slides either end of the strip while preserving orientation and length", () => {
  const strip = findTool("tool-slide-a-ruler-strip")!;
  const run = (values: string) => evaluateTool(strip, values);
  expect(run("3,9,7")).toBe("אורך הרצועה 6 ס״מ. הקצה השני יגיע לסימון 13 ס״מ.");
  expect(run("12,5,10")).toBe("אורך הרצועה 7 ס״מ. הקצה השני יגיע לסימון 3 ס״מ.");
  expect(run("9,2,7")).toContain("לסימון 0 ס״מ");
  expect(run("9,2,6")).toContain("הניחו את הקצה הראשון בסימון 7");
  for (const invalid of ["0,0,1", "2,5,-1", "2.5,5,1"]) expect(() => run(invalid)).toThrow();
});

import { expect, it } from "vitest";
import { editorialSnapshotLessons } from "../src/lib/learning/catalog";
import { explanations } from "../src/lib/learning/explanations";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import lessons from "../src/lib/learning/upper-math-examples.json";

// Use a separate calculation (and for the net, the four adjacent faces).
const answers: Record<keyof typeof lessons, number> = {
  "angle-around-point": (360 - 90 - 110) / 2,
  "composite-area-cut": 4 * 9 + 2 * 5,
  "cube-nets": [1, 2, 4, 5, 6].find(n => ![2, 4, 5, 6].includes(n))!,
  "decimal-distance": 204 - 186,
  "decimal-times-ten": 306 * 10 / 1000,
  "divisibility-by-three": [742, 752, 762, 772].find(n => n % 3 === 0)!,
  "factor-pairs": [1, 2, 3, 4, 5].filter(n => 30 % n === 0).length,
  "find-the-whole": 18 + 18 / 2 * 3,
  "fraction-of-set": 42 - 42 * 5 / 7,
  "fraction-times-fraction": 6 / 3,
  "intersecting-sets": 32 - ((18 - 8) + (15 - 8) + 8),
  "mean-balance": 4 * 10 - 6 - 9 - 13,
  "probability-complement": 4 + 3,
  "range-outlier": 41 - 17,
  "rectangular-prism-volume": (5 * 4 - 17) + 5 * 4,
  "rounding-boundaries": Math.max(...Array.from({length: 100}, (_, i) => 500 + i)
    .filter(n => Math.round(n / 10) === 57)) / 100,
  "sensitivity-budget-exercise": 85 % 13,
  "time-zone-offset": (24 + 2 - 2 - 3) % 24,
  "unit-rate-price": Math.round((3 * 1200 - 2 * 1500) / 18),
  "without-replacement": 6 - (3 - 1),
};

it("publishes distinct complete Hebrew solutions at the reviewed level", () => {
  const seen = new Set<string>();
  expect(Object.keys(answers)).toHaveLength(20);
  for (const slug of Object.keys(answers) as (keyof typeof lessons)[]) {
    const item = lessons[slug];
    const lesson = editorialSnapshotLessons.find(r => r.slug === slug)!;
    expect(lesson).toMatchObject({subject: "מתמטיקה", band: "ד׳–ו׳"});
    expect(lesson.lang ?? "he").toBe("he");
    expect(explanations[slug]).toEqual(item);
    expect(measurementRevisions["/learn/" + slug]! >= "2027-01-02").toBe(true);
    expect(item.steps).toHaveLength(3);
    for (const text of [item.title, item.problem, ...item.steps, item.check]) {
      expect(text).toMatch(/[א-ת]/);
      expect(seen.has(text)).toBe(false);
      seen.add(text);
    }
    expect(item.steps[2].match(/\d+(?:\.\d+)?/g)?.map(Number), slug).toContain(answers[slug]);
  }
  expect(lessons["time-zone-offset"].steps[2]).toContain("יום ראשון בשעה 21:15");
  expect(lessons["without-replacement"].steps[2]).toContain("4 מתוך 6");
  expect(lessons["fraction-times-fraction"].steps[2]).toContain("2 חמישיות");
  expect(lessons["probability-complement"].steps[2]).toContain("7 גזרות מתאימות מתוך 12");
});

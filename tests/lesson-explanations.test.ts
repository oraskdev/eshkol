import { describe, expect, it } from "vitest";
import lessonExplanations from "../src/lib/learning/lesson-explanations.json";
import measurementExplanations from "../src/lib/learning/measurement-explanations.json";
import { statisticsExplanations } from "../src/lib/learning/statistics-explanations";
import { explanations } from "../src/lib/learning/explanations";
import { allResources } from "../src/lib/learning/catalog";

const entries = Object.entries(lessonExplanations);
const lessonSlugs = new Set(allResources().map((r) => r.slug));

describe("lesson explanations batch", () => {
  it("includes the 985 previously published explanations and the preschool observation lesson", () => {
    expect(entries.length).toBeGreaterThanOrEqual(986);
    expect(lessonExplanations["nursery-touch-and-colour"].steps).toHaveLength(3);
  });

  it("only uses keys that are existing lesson slugs", () => {
    const unknown = entries.map(([slug]) => slug).filter((slug) => !lessonSlugs.has(slug));
    expect(unknown).toEqual([]);
  });

  it("gives every entry a title, a problem, exactly three steps and a check", () => {
    for (const [slug, e] of entries) {
      expect(Object.keys(e).sort(), slug).toEqual(["check", "problem", "steps", "title"]);
      expect(e.steps, slug).toHaveLength(3);
      for (const text of [e.title, e.problem, e.check, ...e.steps]) {
        expect(typeof text, slug).toBe("string");
        expect(text.trim().length, slug).toBeGreaterThan(0);
      }
    }
  });

  it("does not collide with an existing explanation", () => {
    const earlier = new Set([
      ...Object.keys(statisticsExplanations),
      ...Object.keys(measurementExplanations),
    ]);
    for (const [slug, e] of entries) {
      expect(earlier.has(slug), slug).toBe(false);
      // Inline entries are spread after this batch; a shared key would replace the batch entry.
      expect(explanations[slug], slug).toEqual(e);
    }
  });

  it("is counted in the merged explanations by lesson slug", () => {
    const counted = allResources().filter((r) => Object.hasOwn(explanations, r.slug)).length;
    expect(counted).toBeGreaterThanOrEqual(985 + 15);
  });
});

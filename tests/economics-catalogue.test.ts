import { describe, expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import sources from "../src/lib/learning/teaching-sources.json";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
describe("independent replay of the financial literacy and economics editions", () => {
  const expected = {
    "commitment-double-entry": [150, 150 - 45, "א"],
    "promise-two-dates": [60 + 30 - 80, 80 - 60, "ב"],
    "idle-machine-margin": [
      40 - 4 * 6,
      Math.floor((40 - 4 * 6) / 8),
      Math.ceil(8 / 6),
    ],
    "opportunity-unit-inversion": [(2 * 9) / 3, Math.floor((7 * 3) / 9), "א"],
    "index-rebase-two-labels": [(100 * 30) / 20, (100 * 30) / 25, "לא"],
    "basket-weights-observation": [3 * 4 + 3, 3 * 5 + 1 - (3 * 4 + 3), "א"],
  };
  for (const [slug, computed] of Object.entries(expected))
    it(slug, () => {
      expect(
        answers[slug as keyof typeof answers].map((x) => x.answer),
      ).toEqual(computed.map(String));
      const source = findTeachingSource(slug);
      expect(source?.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(
        sources.find((s) => s.lesson === source?.lesson)?.sheets,
      ).toContain(slug);
    });
});

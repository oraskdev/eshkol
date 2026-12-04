import { expect, it } from "vitest";
import answers from "../src/lib/learning/worksheet-answers.json";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
const expected = {
  "envelopes-before-counting": ["א", 48 / 6, "ב"],
  "division-check-with-units": [63 / 9, "ב", 63 / 7],
  "missing-divisor-label": ["א", (40 + 15) / 5, 40 / 10],
  "same-ink-new-border": [20 / 100, 20 / 10, "ב"],
  "restore-grid-caption": [7 / 0.7, 2.3 * 10, "א"],
  "grid-pair-sum": [
    0.4 * 100,
    0.4 * 100 + 0.8 * 10,
    (0.4 * 100 + 0.8 * 10) / 100,
  ],
  "ruler-record-repair": [11 - 2, 8 - (12 - 5), "א"],
  "ruler-slide-prediction": [3 + 14 - 6, 18 - (14 - 6), "לא"],
  "ruler-small-ticks": [2 * 10 + 3, 5 * 10 + 1 - (2 * 10 + 3), 30 - 28],
  "tile-order-unit-audit": [2 * 100, 0.5 * 100, 2 * 100 * 0.5 * 100],
  "equal-area-different-edges": [100 * 25, (50 / 100) ** 2, "ב"],
  "missing-shelf-width": [
    0.9 * 100 ** 2,
    0.9 * 100 ** 2 - 3000,
    (0.9 * 100 ** 2 - 3000) / 120,
  ],
};
for (const [slug, computed] of Object.entries(expected)) {
  it("replays all answers and finds the documented source on " + slug, () => {
    expect(answers[slug as keyof typeof answers].map((i) => i.answer)).toEqual(
      computed.map(String),
    );
    expect(findTeachingSource(slug)?.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
  });
}

it("places equivalent decimal labels on the same tick", () => {
  expect(answers["place-decimals-between-marks"].map((t) => t.answer)).toEqual([
    String((40 + 3) / 100),
    String(50 - 43),
    "לא",
  ]);
  expect(430 / 1000).toBe(43 / 100);
});
it("matches the actual school grades across resource and search range boundaries", async () => {
  const { matchesLearningBand } = await import("../src/lib/learning/search");
  expect(matchesLearningBand("ג׳–ד׳", "א׳–ג׳")).toBe(true);
  expect(matchesLearningBand("ג׳–ד׳", "ד׳–ו׳")).toBe(true);
  expect(matchesLearningBand("ה׳–ו׳", "א׳–ג׳")).toBe(false);
  expect(matchesLearningBand("י׳–י״ב", "יא")).toBe(true);
  expect(matchesLearningBand("גן 3–4", "גן 5–6")).toBe(false);
  expect(matchesLearningBand("גן", "גן 3–4")).toBe(true);
  expect(matchesLearningBand("אקדמיה", "ה׳–ו׳")).toBe(false);
});

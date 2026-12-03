import { expect, it } from "vitest";
import { buildSheet } from "../src/lib/learning/math-sheet";
import { mathTopics } from "../src/lib/learning/catalog";
it("reproduces worksheets and checks the worked answers across all levels", () => {
  for (const topic of mathTopics)
    for (const level of [1, 2, 3])
      for (let seed = 0; seed < 50; seed++) {
        const rows = buildSheet(topic, seed, 8, level);
        expect(rows).toEqual(buildSheet(topic, seed, 8, level));
        expect(new Set(rows.map((r) => r.prompt)).size).toBe(8);
        for (const r of rows) {
          const nums = r.prompt.match(/\d+/g)!.map(Number);
          const [a, b, c] = nums;
          const result =
            topic === "number-bonds"
              ? b - a
              : topic === "linear-equations"
                ? (c - b) / a
                : topic === "triangle-area"
                  ? (a * b) / 2
                  : topic === "average-speed"
                    ? a / b
                    : topic === "map-scale"
                      ? a * b
                      : topic === "coding-loops"
                        ? a + b * c
                        : topic === "weekly-budget"
                          ? a - b * c
                          : nums.sort((x, y) => x - y)[2];
          expect(r.answer).toBe(result);
        }
      }
});

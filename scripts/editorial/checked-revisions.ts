import { createHash } from "node:crypto";
import editions from "../../content/learning/reviewed-arithmetic-editions.json";
import type { Worksheet } from "../../src/lib/learning/editorial-supplement";
import { verifiedCalculation } from "./numeric-proof";

export const reviewedCorrections = new Map(
  editions.map((e) => ["/worksheets/" + e.slug, e]),
);
type Edition = (typeof editions)[number];
export function reviewedEditionId(e: Edition) {
  return createHash("sha256")
    .update(JSON.stringify(e))
    .digest("hex")
    .slice(0, 20);
}
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function independentlySolve(slug: string): number[] {
  switch (slug) {
    case "accumulator-vs-counter-counting-items": {
      const amounts = [2, 5, 4, 7, 1, 5];
      return [
        amounts.slice(0, 3).filter((n) => n > 4).length,
        amounts.filter((n) => n >= 4).length,
        sum(amounts.filter((n) => n > 4)),
      ];
    }
    case "logarithm-inverse-logarithm-basic": {
      const exponents = Array.from({ length: 25 }, (_, i) => i - 12);
      return [
        [3, 81],
        [7, 1],
        [2, 1 / 8],
      ].map(
        ([base, value]) => exponents.find((e) => base ** e === value) ?? NaN,
      );
    }
    case "one-to-one-setting-sorting-and-logic": {
      const lonely = (dolls: number, cups: number) =>
        Array.from({ length: dolls }, (_, i) => i).filter((i) => i >= cups)
          .length;
      return [
        lonely(4, 3),
        lonely(5, 3),
        ["בובה א", "בובה ב"].flatMap(() => ["כוס כחולה", "כוס צהובה"]).length,
      ];
    }
    case "ordinal-versus-count-mekomot": {
      const rank = (line: string) => line.indexOf("ד") + 1;
      return [rank("אגדה"), "ואבגדה".indexOf("ג") + 1, rank("אבהגד") - 1];
    }
    case "ordinal-versus-count-misparim": {
      const line = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
      return [
        line(4).concat([5, 6]).length,
        line(8).filter((place) => place > 3).length,
        [1, 2, 3, 4, 5, 6].find((n) => line(n).includes(5))!,
      ];
    }
    case "parallel-intercept-hitchut-y": {
      function rewind(value: number, steps: number, increment: number) {
        for (let i = 0; i < steps; i++) value -= increment;
        return value;
      }
      return [4 * 0 - 7, rewind(14, 3, 2), rewind(5, 2, -3)];
    }
    case "parallel-intercept-mishkal": {
      const tanks = [7, 2];
      for (let t = 0; t < 3; t++) {
        tanks[0] += 2;
        tanks[1] += 2;
      }
      const blue = tanks[0],
        before = tanks[0] - tanks[1];
      tanks[1] += 3;
      tanks[0] += 2;
      tanks[1] += 2;
      return [blue, before, tanks[0] - tanks[1]];
    }
    case "slope-from-points-real-world-slope": {
      const [first, last] = [
        [2, 4],
        [5, 10],
      ];
      return [
        last[1] - first[1],
        (last[1] - first[1]) / (last[0] - first[0]),
        sum(Array.from({ length: 60 }, () => 0.5)),
      ];
    }
    case "standard-error-mean-calculating-standard-error": {
      const se = (sd: number, n: number) => sd / Math.sqrt(n);
      return [
        se(12, 16),
        Array.from({ length: 100 }, (_, i) => i + 1).find(
          (n) => se(12, n) === 1.5,
        )!,
        se(120, 16),
      ];
    }
    case "tangent-line-calculate-slope": {
      const f = (x: number) => x * x,
        secant = (a: number, b: number) => (f(b) - f(a)) / (b - a);
      return [secant(3 - 0.25, 3 + 0.25), secant(3, 5), secant(3, 3.5)];
    }
    case "variable-both-sides-solve-equation-1": {
      const meet = (initial: number) =>
        Array.from({ length: 30 }, (_, i) => i).find(
          (i) => 8 + 3 * i === initial + i,
        )!;
      return [meet(20), 20 + meet(20), meet(24)];
    }
    case "variance-units-sample-variance": {
      const data = [2, 4, 6],
        ss = (v: number[]) => sum(v.map((x) => (x - sum(v) / v.length) ** 2));
      const variance = (v: number[]) => ss(v) / (v.length - 1);
      return [
        ss(data),
        variance(data.map((x) => x + 10)),
        variance(data.map((x) => x * 10)),
      ];
    }
    default:
      throw Error("No independent scenario verification");
  }
}
export function checkedRevision(edition: Edition, current: Worksheet) {
  const original = createHash("sha256")
    .update(
      JSON.stringify(
        [current.title, current.intro, current.method].map((t) =>
          t.trim().replace(/\s+/g, " "),
        ),
      ),
    )
    .digest("hex");
  if (
    original !== edition.sourceSha256 ||
    edition.topic !== current.topic ||
    edition.title !== current.title
  )
    throw Error("Original edition changed since editorial review");
  const values = independentlySolve(edition.slug);
  if (
    edition.tasks.length !== 3 ||
    values.length !== 3 ||
    !edition.tasks.every(
      (t, i) =>
        Number.isFinite(values[i]) &&
        Number(t.answer) === values[i] &&
        verifiedCalculation(t.answer, edition.calculations[i], t.prompt),
    )
  )
    throw Error("Worked calculations disagree with independent scenario");
  return {
    blindReview:
      "Independent executable scenario replay; three outcomes: " +
      values.join(", "),
    arithmetic: edition.calculations,
    solutionReview:
      "Original Hebrew correction reviewed against the canonical topic. Each worked result is verified by a separate scenario implementation and a parsed calculation. No model verdict is claimed for this edition.",
    verificationMethod: "editorial-revision-and-two-executable-checks",
  };
}

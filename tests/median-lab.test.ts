import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MedianLab } from "../src/app/learn/[slug]/MedianLab";
import { compareReadings, original, readings } from "../src/lib/learning/median-lab";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import questions from "../src/lib/learning/additional-questions.json";

it("models a correction and an extra trip without mutating the starting list", () => {
  expect(readings.map(n => compareReadings(n).map(r => [r.sum, r.mean, r.median]))).toEqual([
    [[36,7.2,5],[48,8,6]], [[48,9.6,5],[60,10,6]], [[60,12,5],[72,12,6]],
  ]);
  expect(original).toEqual([2,4,5,7,12]);
  expect(compareReadings(42).map(r=>r.values.slice(r.left,r.right+1))).toEqual([[5],[5,7]]);
});

it("provides an accessible initial example and a distinct six-value print question", () => {
  const slug = "replace-or-add-median";
  expect(resources.filter(r => r.slug === slug)).toMatchObject([{band:"ז׳–ט׳",subject:"סטטיסטיקה"}]);
  expect(findTeachingSource(slug)?.url).toMatch(/gov.uk\/.+#key-stage-3$/);
  const markup = renderToStaticMarkup(createElement(MedianLab));
  expect(markup).toContain('role="status"');
  expect(markup).toContain("/worksheets/median-outlier");
  expect(markup).toContain("/learn/mean-vs-median-skew");
  expect(questions[slug][1]).toBe("ממוצע "+(3+5+7+9+16+32)/6+" וחציון "+(7+9)/2);
});

import { it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import questions from "../src/lib/learning/additional-questions.json";
import { LoopTrace } from "../src/app/learn/[slug]/LoopTrace";
import { runs } from "../src/lib/learning/loop-trace";

it("keeps the initial value separate from every iteration and the final output", () => {
  expect(runs.map(r => r.rows.map(x => [x.i,x.before,x.after]))).toEqual([
    [[0,6,10],[1,10,14],[2,14,18]], [[0,21,18],[1,18,15],[2,15,12],[3,12,9]], [],
  ]);
  expect(runs.map(r => r.rows.at(-1)?.after ?? r.start)).toEqual([18,9,8]);
  expect(runs[2].code).toBe("score = 8\nfor i in range(0):\n    score += 5\nprint(score)");
});

it("publishes a middle-school trace with a verified curriculum source and a separate print problem", () => {
  const slug = "loop-counter-and-value";
  expect(resources.filter(r=>r.slug===slug)).toMatchObject([{band:"ז׳–ט׳",subject:"מדעי המחשב"}]);
  expect(findTeachingSource(slug)?.url).toMatch(/gov.uk\/.+#key-stage-3$/);
  expect(measurementRevisions["/learn/"+slug]).toBe("2026-12-29");
  expect(questions[slug][1]).toBe((17 - 2*4) + " נקודות");
  const markup = renderToStaticMarkup(createElement(LoopTrace));
  expect(markup).toContain("for i in range(3)");
  expect(markup).toContain('role="status"');
  expect(markup).toContain("/learn/off-by-one-loop-trace");
});

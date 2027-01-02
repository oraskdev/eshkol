import { it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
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
  expect(measurementRevisions["/learn/"+slug]).toBe(measurementRevisions["/worksheets/nested-loop-trace"]);
  expect(questions[slug][1]).toBe((17 - 2*4) + " נקודות");
  const markup = renderToStaticMarkup(createElement(LoopTrace));
  expect(markup).toContain("for i in range(3)");
  expect(markup).toContain('role="status"');
  expect(markup).toContain("/learn/off-by-one-loop-trace");
});

it("traces variable-length rounds, a misplaced reset and the inverse scoring task", async () => {
  const { default: sheets } = await import("../src/lib/learning/worksheet-index.json");
  const { default: answers } = await import("../src/lib/learning/worksheet-answers.json");
  const slug = "nested-loop-trace";
  const sheet = sheets.find(s => s.slug === slug)!;
  expect(sheet).toMatchObject({
    band: "ז׳–ט׳", level: "העמקה", topic: "loop-counter-and-value",
  });
  // Inherit the middle-school discipline. A primary-school specialist label
  // would incorrectly open a new set of grade 7–9 curriculum targets.
  expect(worksheetEntries(worksheets, resources).find(s => s.slug === slug)?.subjects)
    .toEqual(["מדעי המחשב"]);
  expect(findTeachingSource(slug, sheet.topic)?.url).toMatch(/gov.uk\/.+#key-stage-3$/);
  expect(measurementRevisions["/worksheets/" + slug]).toBeTruthy();
  const tasks = answers[slug];
  expect(sheet.preview).toBe(tasks[0].prompt);
  const [initial, ...rounds] = sheet.method.match(/\d+/g)!.map(Number);
  const increment = rounds.pop()!;
  expect([initial, ...rounds, increment]).toEqual([4, 1, 2, 3, 2]);
  const trace = (steps: number[], amount: number, reset: boolean) => {
    let score = initial;
    return steps.map(count => {
      if (reset) score = initial;
      for (let step = 0; step < count; step++) score += amount;
      return score;
    });
  };
  const standard = trace(rounds, increment, false);
  const restarted = trace(rounds, increment, true);
  expect(tasks[0].answer).toContain(standard.join(", "));
  expect(tasks[1].answer).toContain(restarted.join(", "));
  expect(standard.findIndex((v, i) => v !== restarted[i])).toBe(1);
  const target = Number(tasks[2].prompt.match(/\d+/)![0]);
  const extended = [...rounds, 4];
  const amount = (target - initial) / extended.reduce((a, b) => a + b);
  expect(tasks[2].answer.match(/\d+/g)?.map(Number)).toEqual([amount, ...trace(extended, amount, false)]);
});

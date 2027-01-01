import { expect, it } from "vitest";
import sheets from "../src/lib/learning/worksheet-index.json";
import answers from "../src/lib/learning/worksheet-answers.json";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEdits } from "../src/lib/learning/measurement-revisions";

const examples = {
  "ruler-nearest-cm-practice-n6": ["8 מ״מ", "37 מ״מ", "87 מ״מ", "13 ס״מ"],
  "estimate-then-measure-cm-n6": ["5 מ״מ", "6 מ״מ", "14 מ״מ", "153 מ״מ"],
  "ruler-nearest-cm-detective-t19": ["2 מ״מ", "9 מ״מ", "12 ס״מ ו־2 מ״מ", "19 ס״מ ו־9 מ״מ"],
};

it.each(Object.entries(examples))("matches all four ruler tasks to their solutions on %s", (slug, expected) => {
  const paper = sheets.find(p => p.slug === slug)!;
  const rows = answers[slug as keyof typeof examples];
  expect(paper.band).toBe("ב׳–ג׳");
  expect(paper.stages?.map(s => s.level)).toEqual(["בסיס", "ביניים", "יישום", "העמקה"]);
  expect(paper.stages?.map(s => s.prompt)).toEqual(rows.map(row => row.prompt));
  expect(paper.preview).toBe(rows[0].prompt);
  rows.forEach((row, i) => expect(row.answer).toContain(expected[i]));
  expect(findTeachingSource(slug, paper.topic)?.sheets).toContain(slug);
  expect(worksheetEdits["/worksheets/" + slug]).toBeTruthy();
});

it("distinguishes error in millimetres from the gap after rounding to centimetres", () => {
  const task = answers["estimate-then-measure-cm-n6"][2];
  const measured = 4 * 10 + 6;
  expect(task.answer).toContain(`${60 - measured} מ״מ`);
  expect(task.answer).toContain(`${6 - Math.round(measured / 10)} ס״מ`);
});

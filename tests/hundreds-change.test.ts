import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { resources } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

const slug = "hundreds-change";
const topic = "pocket-money-savings-goal";
it("keeps the financial literacy URL, grade range and level and links an age-matched savings lesson", () => {
  const entries = worksheetEntries(worksheets, resources).filter(w => w.slug === slug);
  expect(entries).toMatchObject([{topic, band:"ד׳–ו׳", levels:["בסיס"], subjects:["אוריינות פיננסית"]}]);
  expect(resources.filter(r => r.slug === topic)).toMatchObject([{band:entries[0].band, subject:"חינוך פיננסי"}]);
  expect(findTeachingSource(slug, topic)?.url).toBe("https://curriculum.gov.bc.ca/curriculum/mathematics/4/core");
  expect(findTeachingSource(topic)?.url).toBe("https://curriculum.gov.bc.ca/curriculum/mathematics/6/core");
  const date = measurementRevisions["/worksheets/" + slug];
  expect(date).toBeTruthy();
  expect(date).toBe(measurementRevisions["/learn/" + topic]);
});

it("balances the till and counts only whole weekly deposits starting after the corrected change", () => {
  const read = (file:string) => JSON.parse(readFileSync("src/lib/learning/worksheet-" + file + ".json","utf8"));
  const sheet = read("index").find((w:{slug:string}) => w.slug === slug);
  const tasks: {prompt:string, answer:string, why:string}[] = read("answers")[slug];
  expect(tasks).toHaveLength(3);
  expect(sheet.preview).toBe(tasks[0].prompt);
  const numbers = (s:string) => s.match(/\d+/g)?.map(Number) ?? [];
  const [[book,pen,paid],[large,small],[saved,goal,deposit]] = tasks.map(t => numbers(t.prompt));
  expect(tasks[0].prompt).toContain("שני עטים");
  const bill = book+pen+pen;
  const handed = large+small;
  const missing = paid-(bill+handed);
  expect(missing).toBe(5);
  const change = handed+missing;
  const start = saved+change;
  let balance=start, weeks=0;
  expect(deposit).toBeGreaterThan(0);
  while (balance<goal) { balance+=deposit; weeks++; }
  expect(tasks.map(t=>numbers(t.answer))).toEqual([[bill,change],[handed,missing],[start,goal-start,weeks]]);
  expect(numbers(tasks[2].why)).toEqual([balance-deposit,balance]);
  expect(balance-goal).toBe(2);
  const lesson = resources.find(r => r.slug === topic)!;
  expect(numbers(lesson.example.split("\n\n").at(-1)!)).toEqual([85-6,6+6*12,6+7*12]);
});

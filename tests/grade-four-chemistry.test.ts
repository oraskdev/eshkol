import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("chem4-" + id)!.rows;
const answers = {
  layers: [/שמן/, /התרכיז וצבע המאכל/, /טיפות פזורות.*שכבת שמן/, /לא.*אדום.*כחול/],
  grains: [/בכוס ב/, /שתיהן נקיות.*סוכר.*רק מים/, /א תמיסה.*ב תערובת עם משקע.*ג מים בלבד/, /לצלם/],
  sieve: [/חצץ/, /חרוזים.*חצץ/, /ברשת חרוזים ובקערה מי מלח/, /עברו מי מלח/],
  jar: [/25/, /115/, /180/, /25.*180/],
  cap: [/206/, /8/, /214/, /211.*3/],
  tray: [/350/, /350.*350/, /104/, /4 גרם/],
};

it("links six graded investigations to Grade 4 chemistry and both TEKS sources", () => {
  const sheets = gradeSubjectSheets("ד","כימיה",worksheetEntries());
  const levels = ["בסיס","ביניים","יישום","העמקה"];
  const grades = gradeSubjectPages().filter(p => p.subject.slug === "chemistry").map(p => p.grade.slug);
  for (const grade of ["3","4","7","8","9","10","11","12"]) expect(grades).toContain(grade);
  for (const level of levels)
    expect(new Set(sheets.filter(w => w.levels.includes(level)).map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  expect(new Set(sheets.map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  for (const other of ["א","ב","ג","ה","ו","ז","ח","ט","י","יא","יב"])
    expect(gradeSubjectSheets(other,"כימיה",worksheetEntries()).some(w => w.slug.startsWith("chem4-"))).toBe(false);
  const prompts = new Set<string>();
  for (const [key, checks] of Object.entries(answers)) {
    const slug = "chem4-" + key;
    const topic = ["layers","grains","sieve"].includes(key) ? "mixtures-after-rest" : "closed-mixture-mass";
    expect(sheets.filter(w => w.slug === slug)).toMatchObject([{band:"ד",subjects:["כימיה","מדעים"],topic,levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson:topic,issuer:"Texas Education Agency"});
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,answer,why}, i) => {
      expect(prompt.startsWith(levels[i] + " · ")).toBe(true);
      prompts.add(prompt.split(" · ")[1]);
      expect(answer).toMatch(checks[i]);
      expect(why.length).toBeGreaterThan(20);
    });
  }
  expect(prompts.size).toBe(24);
});

it("identifies the observable changes and distinguishes dissolved material from sediment", () => {
  expect(rows("layers").filter(([, now, later]) => now !== later)).toEqual([["שמן","טיפות קטנות","פס עליון"]]);
  expect(rows("layers").filter(([, , later]) => later.endsWith("אחיד")).map(([item]) => item)).toEqual(["תרכיז צלול","צבע מאכל"]);
  expect(rows("grains").filter(([, , bottom]) => bottom === "גרגרים")).toEqual([["ב","חול","גרגרים"]]);
  expect(rows("grains").filter(([, , bottom]) => bottom === "נקייה").map(([, added]) => added)).toEqual(["מעט סוכר","ללא תוספת"]);
  expect(rows("sieve").filter(([, rest]) => rest !== "כלום").map(([, rest]) => rest)).toEqual(["חרוזים","חצץ"]);
  expect(rows("sieve").filter(([input, , output]) => input === output)).toEqual([["מי מלח","כלום","מי מלח"]]);
});

it("reconstructs system masses, the missing lid and the spill from the printed observations", () => {
  const [empty, water, soil] = rows("jar").map(row => Number(row[1]));
  expect([soil, water + soil, empty + water + soil]).toEqual([25,115,180]);
  const [closed, open, lid] = rows("cap").map(row => Number(row[2]));
  expect([closed - lid, closed - open, open + lid]).toEqual([206,8,214]);
  expect([203 + lid, closed - (203 + lid)]).toEqual([211,3]);
  const [before, after, cups] = rows("tray").map(row => Number(row[2]));
  expect(before).toBe(after);
  expect([before, after - cups, after - cups - 100]).toEqual([350,104,4]);
});

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("chem6-" + id)!.rows;

it("covers each Grade 6 chemistry level with ten distinct sheets and no other grade gains the new sheets", () => {
  const entries = worksheetEntries();
  const pair = gradeSubjectSheets("ו", "כימיה", entries);
  const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(w => w.levels.includes(level)).map(w => w.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(url => union.add(url));
  }
  expect(union).toEqual(new Set(pair.map(w => w.slug)));
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/6/chemistry");
  for (const other of ["א","ב","ג","ד","ה","ז","ח","ט","י","יא","יב","אקדמיה"]) {
    expect(gradeSubjectSheets(other,"כימיה",entries).some(w => w.slug.startsWith("chem6-"))).toBe(false);
  }
  const prompts = new Set<string>();
  for (const slug of ["chem6-labels","chem6-depth","chem6-salinity"]) {
    const lesson = "identify-mixtures-grade-six";
    expect(pair.filter(w => w.slug === slug)).toMatchObject([{band:"ו", subjects:["כימיה","מדעים"],topic:lesson,levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson, title:"Science, Grade 6 · S.6.6.B"});
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,why}, i) => {
      expect(prompt.startsWith(levels[i]+" · ")).toBe(true);
      expect(why.length).toBeGreaterThan(20);
      prompts.add(prompt.split(" · ")[1]);
    });
  }
  expect(prompts.size).toBe(12);
});

it("distinguishes composition from appearance and checks each answer", () => {
  const labels = rows("labels");
  expect(labels.filter(r => r[1] === "מים בלבד").map(r => r[0])).toEqual(["ג"]);
  expect(labels.filter(r => r[2] === "נוזל צלול").map(r => r[0])).toEqual(["א","ג"]);
  expect(labels.filter(r => r[2] === "שתי שכבות")).toEqual([["ב","מים ושמן","שתי שכבות"]]);
  expect(bank["chem6-labels"].map(x=>x.answer)).toEqual([
    /ג מכיל מים בלבד/, /שניהם תערובות/, /א אחידה, ב לא אחידה/, /לא.*נוזל צלול/,
  ].map(re=>expect.stringMatching(re)));
});

it("reconstructs equal volume samples and compares the salt mass per 100 grams", () => {
  const samples = rows("depth");
  for (const col of [1,2]) {
    const values = samples.map(row => Number(row[col]));
    expect(values.reduce((a,b)=>a+b,0)).toBe(9);
    expect(Math.max(...values) - Math.min(...values)).toBe(col === 1 ? 0 : 5);
  }
  expect(samples.find(row => row[2] === "6")?.[0]).toBe("למטה");
  expect(bank["chem6-depth"].map(x=>x.answer)).toEqual([
    /למטה, 6 גרם/, /0 גרם.*5 גרם/, /9 גרם.*שונה/, /לא.*50 מיליליטר/,
  ].map(re=>expect.stringMatching(re)));
  const salt = rows("salinity");
  expect(salt.map(([,mass,dry]) => 100 * Number(dry) / Number(mass))).toEqual([8,0,6]);
  expect(Number(salt[2][1]) - Number(salt[2][2])).toBe(94);
  expect(Number(salt[2][2]) / 2).toBe(3);
  expect(bank["chem6-salinity"].map(x=>x.answer)).toEqual([
    /ב.*0 גרם/, /94 גרם/, /3 גרם.*4 גרם/, /א מרוכזת יותר.*8 גרם.*6 בתמיסה ג/,
  ].map(re=>expect.stringMatching(re)));
});

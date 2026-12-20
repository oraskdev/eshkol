import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("chem5-" + id)!.rows;
const answers = {
  magnet: [/אטב ברזל/, /14 פריטים/, /ברזל אחד.*שוב מגנט/, /ברזל נמשכים.*פלסטיק אינם/],
  mesh: [/צהוב בלבד/, /7 מ״מ/, /6 ירוקים.*8 צהובים/, /10 הכדורים שנשארו/],
  float: [/ארבע גולות/, /9 חלקים/, /לא.*לפי הצורה/, /שלוש קוביות העץ שנבדקו/],
  crystals: [/אחרי ההוספה/, /12 גרם/, /112 גרם/, /154 גרם.*התמוסס/],
  residue: [/51 גרם/, /6 גרם/, /ג עם 8.*א עם 6.*ב עם 4/, /צלוחית ב.*הכבדה ביותר/],
  drops: [/טיפות/, /7 גרם/, /43 גרם.*5 גרם/, /מלח ומים.*5 גרם/],
};

it("links six graded investigations to Grade 5 chemistry and both TEKS sources", () => {
  const sheets = gradeSubjectSheets("ה","כימיה",worksheetEntries());
  const levels = ["בסיס","ביניים","יישום","העמקה"];
  const grades = gradeSubjectPages().filter(p => p.subject.slug === "chemistry").map(p => p.grade.slug);
  for (const grade of ["3","4","5","7","8","9","10","11","12"]) expect(grades).toContain(grade);
  for (const level of levels)
    expect(new Set(sheets.filter(w => w.levels.includes(level)).map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  expect(new Set(sheets.map(w => w.slug)).size).toBeGreaterThanOrEqual(10);
  for (const other of ["א","ב","ג","ד","ו","ז","ח","ט","י","יא","יב"])
    expect(gradeSubjectSheets(other,"כימיה",worksheetEntries()).some(w => w.slug.startsWith("chem5-"))).toBe(false);
  const prompts = new Set<string>();
  for (const [key, checks] of Object.entries(answers)) {
    const slug = "chem5-" + key;
    const topic = ["magnet","mesh","float"].includes(key) ? "separate-by-property" : "find-dissolved-solids";
    expect(sheets.filter(w => w.slug === slug)).toMatchObject([{band:"ה",subjects:["כימיה","מדעים"],topic,levels}]);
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

it("reconstructs the three separations from the printed properties", () => {
  const magnetic = rows("magnet").filter(r => r[2] === "כן");
  expect(magnetic).toEqual([["אטב ברזל","7","כן"]]);
  expect(Number(magnetic[0][1]) - 6).toBe(1);
  expect(rows("magnet").reduce((n,r) => n + (r[2] === "לא" ? Number(r[1]) : 0), 0)).toBe(14);
  const balls = rows("mesh").flatMap(([color, diameter, count]) =>
    Array.from({ length:Number(count) }, () => ({color, size:Number(diameter)})));
  expect(balls.filter(b => b.size < 4).map(b => b.color)).toEqual(Array(8).fill("צהוב"));
  expect(balls.filter(b => b.size >= 4 && b.size < 7).map(b => b.color)).toEqual(Array(6).fill("ירוק"));
  expect(balls.filter(b => b.size >= 7).map(b => b.color)).toEqual(Array(4).fill("סגול"));
  expect(balls.filter(b => b.size >= 4)).toHaveLength(10);
  const afloat = rows("float").filter(r => ["צף","צפה"].includes(r[2]));
  expect(afloat.map(r => r[0])).toEqual(["פקק שעם","קוביית עץ"]);
  expect(afloat.reduce((n,r) => n + Number(r[1]), 0)).toBe(9);
  expect(rows("float").find(r=>r[2]==="שוקעת")).toEqual(["גולת זכוכית","4","שוקעת"]);
});

it("subtracts tare and residual water and ranks samples by dry mass", () => {
  const [water, added, dissolved] = rows("crystals").map(r => Number(r[2]));
  expect([added-water, dissolved-42, dissolved-added]).toEqual([12,112,0]);
  const dry = rows("residue").map(([id, tare, total]) => ({id, salt:Number(total)-Number(tare)}));
  expect(dry.sort((a,b) => b.salt-a.salt)).toEqual([{id:"ג",salt:8},{id:"א",salt:6},{id:"ב",salt:4}]);
  const [start, wet, end] = rows("drops").map(r => Number(r[2])-24);
  expect([end, start-end, wet-end, wet]).toEqual([7,43,5,12]);
});

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("physics4-" + id)!.rows;

it("covers each Grade 4 physics level with ten distinct sheets and no other grade gains the new sheets", () => {
  const entries = worksheetEntries();
  const pair = gradeSubjectSheets("ד", "פיזיקה", entries);
  const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(w => w.levels.includes(level)).map(w => w.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(url => union.add(url));
  }
  expect(union).toEqual(new Set(pair.map(w => w.slug)));
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/4/physics");
  for (const other of ["א","ב","ג","ה","ו","ז","ח","ט","י","יא","יב","אקדמיה"]) {
    expect(gradeSubjectSheets(other,"פיזיקה",entries).some(w => w.slug.startsWith("physics4-"))).toBe(false);
  }
  const prompts = new Set<string>();
  for (const slug of ["physics4-peaks","physics4-amplitude","physics4-float","physics4-cart","physics4-collision","physics4-warmth"]) {
    const wave = ["physics4-peaks","physics4-amplitude","physics4-float"].includes(slug);
    const lesson = wave ? "waves-crest-spacing" : "motion-energy-evidence";
    expect(pair.filter(w => w.slug === slug)).toMatchObject([{band:"ד", subjects:["פיזיקה","מדעים"],topic:lesson,levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson, title:expect.stringContaining(wave ? "4-PS4-1" : "4-PS3-1")});
    expect(bank[slug]).toHaveLength(4);
    bank[slug].forEach(({prompt,why}, i) => {
      expect(prompt.startsWith(levels[i]+" · ")).toBe(true);
      expect(why.length).toBeGreaterThan(20);
      prompts.add(prompt.split(" · ")[1]);
    });
  }
  expect(prompts.size).toBe(24);
});

function checkAnswers(id: string, patterns: RegExp[]) {
  expect(bank["physics4-" + id].map(x => x.answer))
    .toEqual(patterns.map(pattern => expect.stringMatching(pattern)));
}

it("distinguishes horizontal spacing, vertical excursion and motion of a fixed float", () => {
  const peaks = rows("peaks").map(([,x,y]) => [+x,+y]);
  expect(peaks.map(([x,y]) => y-x)).toEqual([5,5,5]);
  expect(peaks.slice(1).map(([x]) => x)).toEqual(peaks.slice(0,-1).map(([,y]) => y));
  expect(peaks[2][1] + (peaks[2][1] - peaks[2][0])).toBe(22);
  checkAnswers("peaks", [/12/,/5/,/22/,/שלושה/]);

  const levels = rows("amplitude").map(([,rest,high]) => [+high, Number(high)-Number(rest), 2*Number(rest)-Number(high)]);
  expect(levels).toEqual([[26,6,14],[34,4,26],[30,6,18]]);
  checkAnswers("amplitude", [/ירוק.*34/,/כחול 6.*ירוק 4/,/24.*18/,/כחול.*סגול.*6.*4/]);

  const float = rows("float").map(row => row.map(Number));
  expect(float.map(([t,x,h]) => [x-4*t,h+3*t])).toEqual([[10,11],[10,11],[10,11]]);
  expect(float[2][2]-float[0][2]).toBe(-6);
  expect((float[2][1]-float[0][1])/2 * 3).toBe(12);
  checkAnswers("float", [/1.*14/,/6.*8/,/22.*10.*12/,/לא.*גובה/]);
});

it("derives speeds, compares repeated collisions and checks temperature changes", () => {
  expect(rows("cart").map(([,time,distance]) => Number(distance)/Number(time))).toEqual([30,25,30]);
  expect([2,4].map(t => 100/t > 30)).toEqual([true,false]);
  checkAnswers("cart", [/ב.*3/,/30.*25/,/ב.*א וג שוות/,/2.*4/]);
  const attempts = rows("collision");
  const slow = attempts.filter(([,speed]) => speed === "נמוכה").map(r => +r[2]);
  const fast = attempts.find(([,speed]) => speed === "גבוהה")!;
  expect(slow).toEqual([12,14]);
  expect(+fast[2]-Math.max(...slow)).toBe(13);
  expect(slow.includes((slow[0]+slow[1])/2)).toBe(false);
  checkAnswers("collision", [/12/,/13/,/27.*נמדוד/,/13.*12.*14/]);
  const heat = rows("warmth").map(row => row.map(Number));
  expect(heat.map(([,a,b]) => a-b)).toEqual([16,8,4]);
  expect([1,2].map(col => heat[2][col]-heat[0][col])).toEqual([-6,6]);
  checkAnswers("warmth", [/א.*16/,/ירידה.*6.*עלייה.*6/,/מתא א לתא ב/,/16.*8.*4/]);
});

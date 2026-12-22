import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const bank: Record<string, {prompt: string; answer: string; why: string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const rows = (id: string) => worksheetTable("physics5-" + id)!.rows;

it("covers each Grade 5 physics level with ten distinct sheets and no other grade gains the new sheets", () => {
  const entries = worksheetEntries();
  const pair = gradeSubjectSheets("ה", "פיזיקה", entries);
  const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(w => w.levels.includes(level)).map(w => w.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(url => union.add(url));
  }
  expect(union).toEqual(new Set(pair.map(w => w.slug)));
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/5/physics");
  for (const other of ["א","ב","ג","ד","ו","ז","ח","ט","י","יא","יב","אקדמיה"]) {
    expect(gradeSubjectSheets(other,"פיזיקה",entries).some(w => w.slug.startsWith("physics5-"))).toBe(false);
  }
  const prompts = new Set<string>();
  for (const slug of ["physics5-globe","physics5-toss","physics5-plumb","physics5-compass","physics5-cloud","physics5-chalk"]) {
    const gravity = ["physics5-globe","physics5-toss","physics5-plumb"].includes(slug);
    const lesson = gravity ? "gravity-local-down" : "shadow-tracks-in-the-yard";
    expect(pair.filter(w => w.slug === slug)).toMatchObject([{band:"ה", subjects:["פיזיקה","מדעים"],topic:lesson,levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson, title:expect.stringContaining(gravity ? "5-PS2-1" : "5-ESS1-2")});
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
  expect(bank["physics5-" + id].map(x => x.answer))
    .toEqual(patterns.map(pattern => expect.stringMatching(pattern)));
}

it("checks the inward arrows, flight sequence and plumb line in the board frame", () => {
  const inward: Record<string,string> = { למעלה:"מטה", מימין:"שמאלה", למטה:"מעלה", משמאל:"ימינה" };
  expect(rows("globe").filter(([,pos,arrow]) => inward[pos] !== arrow).map(([kid]) => kid)).toEqual(["גל"]);
  checkAnswers("globe", [/מטה.*מתאימה/, /גל.*שמאלה.*אור.*נכונה/, /ימינה.*הפוך/, /תיפול|ייפול/]);
  const flight = rows("toss");
  const [a,b,c] = flight.map(([,height]) => Number(height));
  expect([b-a,c-b,c-a]).toEqual([20,-20,0]);
  expect(flight.filter(([, ,force]) => force === "מטה").map(([frame]) => frame)).toEqual(["ג"]);
  checkAnswers("toss", [/20/, /שווה.*עולה.*יורד/, /מטה.*צילום ג/, /נשאר בשיא.*ירד/]);
  // Project downward gravity onto the board's right axis after clockwise rotation.
  const tilts: Record<string,number> = {"ללא הטיה":0,"ימינה":30,"שמאלה":-30};
  for (const [,tilt,line] of rows("plumb")) {
    expect(line).toBe(["שמאלי","אמצעי","ימני"][1+Math.sign(Math.sin(tilts[tilt]*Math.PI/180))]);
  }
  checkAnswers("plumb", [/א בלבד/, /ימני.*שמאלי/, /ימני.*לאמצעי/, /לעצירה/]);
});

it("reconstructs the plotted endpoints, the missing observation and the chalk interval", () => {
  const x: Record<string,number> = {"מערב":-1,"צפון":0,"מזרח":1};
  const ends = rows("compass").map(([,dir,len]) => x[dir]*+len);
  expect(ends.map(v => v/10)).toEqual([-4,0,4]);
  expect(+rows("compass")[1][2]/10).toBe(2);
  expect(ends[2]-ends[0]).toBe(80);
  checkAnswers("compass", [/4.*שמאלה/, /2.*למעלה.*4.*ימינה/, /80/, /שוות.*נפרדות/]);
  const readings = rows("cloud");
  expect(readings.map(([hour]) => +hour)).toEqual([10,12,13]);
  const lengths = readings.map(([,len]) => +len);
  expect(lengths.map(v => v/6)).toEqual([6,2,3]);
  expect([lengths[0]-lengths[1], lengths[2]-lengths[1]]).toEqual([24,6]);
  expect([30,18].every(v=>lengths[0]>v && v>lengths[1])).toBe(true);
  checkAnswers("cloud", [/12.*6.*2.*3/, /11.*לא נמדד/, /24.*6/, /שתי ההצעות אפשריות/]);
  const tips = rows("chalk").map(([,dir,len]) => x[dir]*+len);
  const start=30, end=50;
  expect([start/5,(end-start)/5]).toEqual([6,4]);
  expect(tips.map(tip => tip>=start && tip<=end)).toEqual([false,true,false]);
  expect(tips[2]-end).toBe(35);
  checkAnswers("chalk", [/6.*4/, /רק.*אחר הצהריים/, /35.*כל הפס/, /לפני השקיעה.*אינה ידועה/]);
});

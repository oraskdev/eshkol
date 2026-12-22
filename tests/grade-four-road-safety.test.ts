import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const subject = "בטיחות בדרכים";
const lessons = ["crosswalk-clear-view","intersection-turning-traffic"];
const names = ["road4-view","road4-detour","road4-turns","road4-signal"];
const answers: Record<string, {prompt:string; answer:string; why:string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const levels = ["בסיס","ביניים","יישום","העמקה"];

it("gives Grade 4 ten unique road safety sheets per level without broadening an age band", () => {
  const inventory = worksheetEntries();
  const pair = gradeSubjectSheets("ד",subject,inventory);
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(x=>x.levels.includes(level)).map(x=>x.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(k => union.add(k));
  }
  expect(union).toEqual(new Set(pair.map(x => x.slug)));
  expect(gradeSubjectPages().map(x => x.path)).toContain("/worksheets/grades/4/road-safety");
  for(const band of ["א","ב","ג","ה","ו","ז","ח","ט","י","יא","יב","גן","אקדמיה"]) {
    expect(gradeSubjectSheets(band,subject,inventory).filter(x=>names.includes(x.slug))).toHaveLength(0);
  }
  const prompts = new Set<string>();
  names.forEach((slug,i) => {
    const lesson = lessons[Math.floor(i/2)];
    expect(pair.filter(r=>r.slug===slug)).toMatchObject([{band:"ד",topic:lesson,subjects:[subject],levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson,title:expect.stringContaining("Grades 4–5"),
      url:"https://www.nhtsa.gov/sites/nhtsa.gov/files/cpsc-45-lessonplan.pdf"});
    expect(answers[slug]).toHaveLength(4);
    answers[slug].forEach((row,j)=>{
      expect(row.prompt.startsWith(levels[j]+" · ")).toBe(true);
      expect(row.why.length).toBeGreaterThan(20);
      prompts.add(row.prompt.split(" · ")[1]);
    });
  });
  expect(prompts.size).toBe(16);
});

it("recomputes the safe-view candidate, distances, turns and simultaneous observations", () => {
  const [view, detour, turns, signal] = names.map(k=>worksheetTable(k)!.rows);
  const [sight, distance, cars, light] = names.map(k=>answers[k].map(a=>a.answer));
  const clear = view.filter(([,left,right])=>[left,right].every(side=>side==="ראות מלאה"));
  expect(clear.map(r=>r[0])).toEqual(["הספרייה"]);
  expect(sight[0]).toContain(view[1][2]+" מימין");
  expect(sight[1]).toContain(clear[0][0]);
  expect(sight[2]).toMatch(/^אפס.*מדרכה/);
  expect(sight[3]).toMatch(/^לא.*מכונית.*אורי/);
  const ordered = [...detour].sort((x,y)=>Number(x[1])-Number(y[1]));
  const [short,long] = ordered.filter(r=>r[2].startsWith("פתוח"));
  expect(distance[0]).toContain(ordered[0][0]);
  expect(distance[1]).toContain(short[0]);
  expect(distance[1]).toContain(String(Number(long[1])-Number(short[1])));
  expect(distance[2]).toContain(String(2*(Number(short[1])-Number(ordered[0][1]))));
  expect(distance[3]).toMatch(/מדרכה.*חלופה/);
  expect(cars[0]).toContain(turns.find(r=>r[1]==="מאחור")![0]);
  const meeting = turns.filter(r=>r[2].includes("דרך הפסים"));
  expect(meeting).toHaveLength(2);
  for (const row of meeting) expect(cars[2]).toContain(row[0]);
  expect(cars[1]).toMatch(/אוטובוס.*מונית/);
  expect(cars[3]).toContain("ממול ומאחור");
  expect(signal.filter(r=>r[1]==="כן").map(r=>r[0])).toEqual(["ראשון","שלישי"]);
  expect(light[0]).toMatch(/ראשון.*שלישי/);
  expect(light[1]).toMatch(/רכב פונה.*אינו מתיר/);
  const simultaneous = signal.filter(r=>r[1]==="כן" && r[2]==="אין");
  expect(simultaneous).toHaveLength(1);
  expect(light[2]).toContain(simultaneous[0][0]);
  expect(light[3]).toContain("זמנים שונים");
});

it("checks light visibility and counts bikes with overlapping equipment only once", () => {
  const keys = ["bike-light-colors-check-n13","reflector-flashlight-test-n13","bike-lights-detective-t18"];
  for (const k of keys) {
    expect(findTeachingSource(k)?.url).toBe("https://www.nhtsa.gov/road-safety/bicycle-safety");
    expect(worksheetEntries().find(r=>r.slug===k)?.band).toBe("ד׳–ו׳");
    expect(answers[k]).toHaveLength(4);
  }
  const [colors,experiment,detective] = keys.map(k=>answers[k]);
  expect(colors[0].answer).toMatch(/לבן מלפנים.*אדום מאחור/);
  expect(colors[2].answer).toContain("שבע מתוך שמונה");
  expect(colors[3].answer).toContain("להסתיר");
  expect(experiment[2].answer).toMatch(/שמונה.*ארבעה/);
  expect(experiment[3].answer).toMatch(/דולק.*רק את הכיסוי/);
  expect(detective[2].answer).toContain("לתקן את הפנס");
  const [total,front,rear,both] = detective[3].prompt.match(/\d+/g)!.map(Number);
  expect(total - (front-both) - (rear-both) - both).toBe(1);
  expect(detective[3].answer).toContain("לזוג אחד");
});

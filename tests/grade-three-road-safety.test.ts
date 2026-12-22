import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const subject = "בטיחות בדרכים";
const lessons = ["driveway-stop-and-check","parking-lot-walk-together"];
const names = ["road3-gate","road3-clues","road3-route","road3-lost"];
const answers: Record<string, {prompt:string; answer:string; why:string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const levels = ["בסיס","ביניים","יישום","העמקה"];

it("gives Grade 3 ten unique road safety sheets per level without broadening an age band", () => {
  const inventory = worksheetEntries();
  const pair = gradeSubjectSheets("ג",subject,inventory);
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(x=>x.levels.includes(level)).map(x=>x.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(k => union.add(k));
  }
  expect(union).toEqual(new Set(pair.map(x => x.slug)));
  expect(gradeSubjectPages().map(x => x.path)).toContain("/worksheets/grades/3/road-safety");
  for(const band of ["א","ב","ד","ה","ו","ז","ח","ט","י","יא","יב","גן","אקדמיה"]) {
    expect(gradeSubjectSheets(band,subject,inventory).filter(x=>names.includes(x.slug))).toHaveLength(0);
  }
  const prompts = new Set<string>();
  names.forEach((slug,i) => {
    const lesson = lessons[Math.floor(i/2)];
    expect(pair.filter(r=>r.slug===slug)).toMatchObject([{band:"ג",topic:lesson,subjects:[subject],levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson,title:expect.stringContaining("Grades 2–3"),
      url:"https://www.nhtsa.gov/sites/nhtsa.gov/files/cpsc-23-lessonplan.pdf"});
    expect(answers[slug]).toHaveLength(4);
    answers[slug].forEach((row,j)=>{
      expect(row.prompt.startsWith(levels[j]+" · ")).toBe(true);
      expect(row.why.length).toBeGreaterThan(20);
      prompts.add(row.prompt.split(" · ")[1]);
    });
  });
  expect(prompts.size).toBe(16);
});

it("reconstructs both approaches, two directions of danger, distances and incident reports", () => {
  const [gate,clues,route,lost] = names.map(k=>worksheetTable(k)!.rows);
  const stop = (walk:string[][]) => walk[walk.findIndex(([,place])=>place==="בנתיב הרכב")-1][0];
  expect(answers[names[0]][1].answer).toContain(stop(gate));
  expect(answers[names[0]][2].answer).toContain(stop([...gate].reverse()));
  expect(clues.find(([,yard])=>yard.includes("אור לבן"))?.[0]).toBe("א");
  expect(clues.find(([, ,road])=>road.includes("פונה"))?.[0]).toBe("ב");
  expect(answers[names[1]][1].answer).toMatch(/א מהחצר.*ב מהכביש/);
  expect(answers[names[1]][3].answer).toMatch(/^לא.*מהכביש/);
  const sidewalk = route.find(([,kind])=>kind.includes("מדרכה"))!;
  const shortest = [...route].sort((x,y)=>Number(x[2])-Number(y[2]))[0];
  expect(answers[names[2]][0].answer).toContain(sidewalk[0]);
  expect(answers[names[2]][1].answer).toContain(shortest[0]);
  expect(answers[names[2]][1].answer).toContain(String(Number(sidewalk[2])-Number(shortest[2])));
  expect(answers[names[2]][3].answer).toMatch(/^לא.*מבוגר/);
  const reported = lost.find(([, ,action])=>action.startsWith("סיפר"))!;
  for(const word of reported.slice(0,2)) expect(answers[names[3]][0].answer).toContain(word);
  expect(answers[names[3]][3].answer).toContain("נשארים עם המבוגר");
});

it("requires belt fit in addition to age and repeats helmet checks with an adult", () => {
  const family = "booster-family-cards-n36", quiz = "booster-seat-true-false-t19", trip = "booster-short-trip-n36";
  for (const k of [family,quiz,trip]) {
    expect(findTeachingSource(k)?.url).toMatch(/^https:\/\/me\.health\.gov\.il\/.*booster-seat-safety\/$/);
    expect(JSON.stringify(answers[k])).not.toMatch(/בן (9|10|12) נוסע עם חגורת/);
  }
  expect(answers[quiz][0].answer).toMatch(/לא נכון.*מבוגר/);
  expect(answers[quiz][1].answer).toMatch(/אגן הירכיים.*מרכז החזה/);
  expect(answers[family][1].answer).toContain("שניים");
  expect(answers[trip][1].answer).toContain("חגורה אחת");
  const helmet = "helmet-three-checks-n36";
  expect(findTeachingSource(helmet)?.url).toContain("8019_fitting-a-helmet.pdf");
  expect(answers[helmet][0].answer).toContain("גם נועה וגם גל");
  expect(answers["helmet-fix-it-cases-n36"][1].answer).toContain("שתי אצבעות");
  expect(answers["bike-helmet-fit-check-game-t22"][3].answer).toContain("באצבע אחת");
});

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const subject = "בטיחות בדרכים";
const lessons = ["safer-school-route","reaction-and-braking","road-safety-campaign"];
const names = ["routes","map-key","stop-line","missing-distance","attention","poster","message-test"].map(key=>"road6-"+key);
const answers: Record<string, {prompt:string; answer:string; why:string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const levels = ["בסיס","ביניים","יישום","העמקה"];

it("adds seven Grade 6 papers without losing the ten earlier papers or broadening the age band", () => {
  const inventory = worksheetEntries();
  const pair = gradeSubjectSheets("ו",subject,inventory);
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(x=>x.levels.includes(level)).map(x=>x.slug));
    expect(urls.size).toBeGreaterThanOrEqual(17);
    expect([...urls].filter(k => !names.includes(k)).length).toBeGreaterThanOrEqual(10);
    urls.forEach(k => union.add(k));
  }
  expect(union).toEqual(new Set(pair.map(x => x.slug)));
  expect(gradeSubjectPages().map(x => x.path)).toContain("/worksheets/grades/6/road-safety");
  for(const band of ["א","ב","ג","ד","ה","ז","ח","ט","י","יא","יב","גן 2–3","גן 3–4","גן 4–5","גן 5–6","אקדמיה"]) {
    expect(gradeSubjectSheets(band,subject,inventory).filter(x=>names.includes(x.slug))).toHaveLength(0);
  }
  const prompts = new Set<string>();
  names.forEach((slug,i) => {
    const lesson = lessons[i<2 ? 0 : i<5 ? 1 : 2];
    expect(pair.filter(r=>r.slug===slug)).toMatchObject([{band:"ו",topic:lesson,subjects:[subject],levels}]);
    expect(findTeachingSource(slug)).toMatchObject({lesson,title:expect.stringContaining("Ages 7–12"),
      url:expect.stringMatching(/^https:\/\/www\.think\.gov\.uk\/resource\/lesson-/)});
    expect(answers[slug]).toHaveLength(4);
    answers[slug].forEach((row,j)=>{
      expect(row.prompt.startsWith(levels[j]+" · ")).toBe(true);
      expect(row.why.length).toBeGreaterThan(20);
      prompts.add(row.prompt.split(" · ")[1]);
    });
  });
  expect(prompts.size).toBe(28);
});

const tables = names.map(k => worksheetTable(k)!.rows);
const solutions = names.map(k => answers[k].map(r => r.answer));

it("eliminates a blocked path and keeps an unknown sightline distinct from an open one", () => {
  const [routes, key] = tables;
  const [distance, map] = solutions;
  const open = routes.filter(r => r[2].includes("ראות פתוחה")).sort((a,b) => Number(a[1])-Number(b[1]));
  const [short, long] = open.map(r => Number(r[1]));
  expect(distance[0]).toContain(routes.find(r => r[2].includes("חסומה"))![0]);
  expect(distance[1]).toContain(open[0][0]);
  expect(distance[1]).toContain(String(long-short));
  expect(distance[2].replaceAll(",","")).toContain(String(short+long));
  expect(distance[3]).toContain(open[1][0]);
  expect(map[0]).toContain(key.find(r => r[1]==="ח")![0]);
  expect(key.filter(r=>r[1]==="פ" && r[2]==="פ")).toHaveLength(1);
  expect(key.filter(r=>r[1]==="פ" && r[2]!=="ח")).toHaveLength(2);
  expect(map[1]).toContain("אין מידע");
  expect(map[2]).toContain("שני קטעים");
  expect(map[3]).toMatch(/השוק.*הגן/);
});

it("recomputes stopping distances, scale marks, missing segments and the reaction-time comparison", () => {
  const [, , line, missing, trial] = tables;
  const [, , stopping, brakes, time] = solutions;
  const totals = line.map(([,a,b]) => Number(a)+Number(b));
  expect(stopping[0]).toContain(line[0][1]);
  for (const n of totals.slice(0,2)) expect(stopping[1]).toContain(String(n));
  for (const n of [Number(line[2][1])/2,totals[2]/2]) expect(stopping[2]).toContain(String(n));
  expect(stopping[3]).toContain(String(totals[2]));
  for (const [,a,b] of missing.slice(0,2)) expect(brakes[1]).toContain(String(Number(b)-Number(a)));
  expect(brakes[2]).toContain(String(Number(missing[2][2])-Number(missing[2][1])/3));
  expect(brakes[3]).toMatch(/25.*8.*11/);
  const sums = [1,2].map(i=>trial.reduce((sum,row)=>sum+Number(row[i]),0));
  const faster = trial.filter(r=>Number(r[2])<Number(r[1]));
  expect(faster.map(r=>r[0])).toEqual(["ג"]);
  expect(time[0]).toContain(String(Math.min(...trial.map(r=>Number(r[1])))));
  expect(time[1]).toContain(String(Number(faster[0][1])-Number(faster[0][2])));
  for (const n of sums) {
    expect(n%3).toBe(2);
    expect(time[2]).toContain(String(Math.floor(n/3))+" ושני שלישים");
  }
  expect(time[2]).toContain(String((sums[1]-sums[0])/trial.length));
  expect(time[3]).toContain("ג הגיב מהר יותר");
});

it("separates the highest count from the highest fraction in the poster survey", () => {
  const poster = tables[5], results = tables[6];
  expect(solutions[5][0]).toContain(poster.find(r=>r[1]==="לא צוין")![0]);
  expect(solutions[5][1]).toContain("רק ג");
  expect(solutions[5][2]).toMatch(/מדרכה.*טלפון לתיק/);
  expect(solutions[5][3]).toContain("לכל הכיוונים");
  const most = [...results].sort((a,b)=>Number(b[2])-Number(a[2]))[0];
  expect(solutions[6][0]).toContain(most[0]);
  expect(results.filter(([,n,y])=>4*Number(y)===3*Number(n)).map(r=>r[0])).toEqual(["גל","ענן"]);
  expect(solutions[6][1]).toContain("שלושה רבעים");
  expect(Math.ceil(Number(most[1])*3/4)-Number(most[2])).toBe(5);
  expect(solutions[6][2]).toContain("חמישה");
  expect(solutions[6][3]).toContain("להסביר");
});

it("checks the detour, missing sightline, braking segment and largest response change", () => {
  const [routes, , line, , trial] = tables;
  const [, map, stopping, brakes, time, poster, results] = solutions;
  const detour = Number(routes.find(r => r[0] === "רימון")![1]) + 70;
  expect(solutions[0][3]).toContain(String(detour));
  expect(map[2]).toContain("רק קטע הספרייה");
  expect(stopping[2]).toContain(String(Number(line[2][2]) / 2) + " סנטימטרים");
  expect(brakes[0]).toContain("אין להוסיף");
  const delta = Math.max(...trial.map(([, quiet, talking]) => Number(talking) - Number(quiet)));
  expect(time[1]).toContain(String(delta));
  expect(poster[3]).toContain("אינה אישור לחצות");
  expect(results[3]).toContain("אין מדידה מלפני הקריאה");
});

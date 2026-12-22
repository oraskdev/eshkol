import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";
import { worksheetTable } from "../src/lib/learning/worksheet-tables";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";

const subject = "בטיחות בדרכים";
const lessons = ["school-bus-boarding","school-bus-safe-exit"];
const names = ["road5-boarding","road5-waiting","road5-exit","road5-lost-item"];
const answers: Record<string, {prompt:string; answer:string; why:string}[]> =
  JSON.parse(readFileSync("src/lib/learning/worksheet-answers.json","utf8"));
const levels = ["בסיס","ביניים","יישום","העמקה"];

it("gives Grade 5 ten unique road safety sheets per level without broadening an age band", () => {
  const inventory = worksheetEntries();
  const pair = gradeSubjectSheets("ה",subject,inventory);
  const union = new Set<string>();
  for (const level of levels) {
    const urls = new Set(pair.filter(x=>x.levels.includes(level)).map(x=>x.slug));
    expect(urls.size).toBeGreaterThanOrEqual(10);
    urls.forEach(k => union.add(k));
  }
  expect(union).toEqual(new Set(pair.map(x => x.slug)));
  expect(gradeSubjectPages().map(x => x.path)).toContain("/worksheets/grades/5/road-safety");
  for(const band of ["א","ב","ג","ד","ו","ז","ח","ט","י","יא","יב","גן","אקדמיה"]) {
    expect(gradeSubjectSheets(band,subject,inventory).filter(x=>names.includes(x.slug))).toHaveLength(0);
  }
  const prompts = new Set<string>();
  names.forEach((slug,i) => {
    const lesson = lessons[Math.floor(i/2)];
    expect(pair.filter(r=>r.slug===slug)).toMatchObject([{band:"ה",topic:lesson,subjects:[subject],levels}]);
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

it("checks the boarding signal, waiting area, exit order and dropped items against the tables", () => {
  const [bus, stop, exit, lost] = names.map(k => worksheetTable(k)!.rows);
  const [board, wait, leave, report] = names.map(k => answers[k].map(r => r.answer));
  const ready = bus.filter(([,state,signal]) => state==="עומדת ודלת פתוחה" && signal==="יש");
  expect(ready).toHaveLength(1);
  expect(board[0]).toContain(bus.find(r=>r[1].startsWith("מאטה"))![0]);
  expect(board[1]).toMatch(/עומדת.*פתוחה.*בשלישי/);
  expect(board[2]).toContain(ready[0][0]);
  expect(board[2]).toContain("מעקה");
  expect(board[3]).toMatch(/^לא.*לאות ברור מהנהגת/);
  const quiet = stop.filter(r => r[2]==="עמידה שקטה");
  const safe = quiet.filter(r=>r[1]==="רחוק מהכביש");
  expect(safe).toHaveLength(1);
  expect(wait[1]).toContain(safe[0][0]);
  const edge = quiet.find(r=>r[1].startsWith("ליד"))![0];
  expect(wait[0]).toContain(edge);
  expect(wait[3]).toContain(edge);
  for(const r of stop.filter(r=>!safe.includes(r))) expect(wait[2]).toContain(r[0]);
  const order = ["ההסעה מאטה","עצירה מלאה בתחנה","אחרי הירידה"].map(event=>exit.find(r=>r[1]===event)![0]);
  expect(leave[0]).toContain("כרטיס "+order[0]);
  expect(leave[1]).toContain(order.join(", "));
  expect(leave[2]).toMatch(/לשבת.*יעצור לגמרי/);
  expect(leave[3]).toMatch(/מתרחקים.*מבוגר/);
  const tell = lost.filter(r=>r[2]==="לדווח למלווה");
  expect(tell.map(r=>r[0])).toEqual(["תמר"]);
  expect(report[0]).toMatch(/כדור.*מתחת לאוטובוס/);
  expect(report[1]).toMatch(/ילד מתקרב.*הנהג/);
  expect(report[2]).toMatch(/קלמר.*גלגל.*הודיעו לנהג/);
  expect(report[3]).toMatch(/יישאר עם המלווה.*לנהג.*המחברת/);
});

import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";

const topic = "make-revision-cards";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g46"));

it("offers distinct Hebrew self-assessment tasks in each grade from 4 to 6 only", () => {
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ד׳–ו׳", subject:"מיומנויות למידה"});
  const entries = worksheetEntries();
  const pages = gradeSubjectPages().map(page => page.path);
  expect(papers).toHaveLength(2);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(entry.subjects).toEqual(["מיומנויות למידה"]);
    expect(entry.band).toBe("ד׳–ו׳");
    for (const band of ["ג","ז","אקדמיה","גן 5–6"]) expect(matchWorksheet(entry,{band})).toBe(false);
    expect(findTeachingSource(p.slug,topic)?.url).toMatch(/ies\.ed\.gov\/ncee\/wwc\/PracticeGuide\/1$/);
    const tasks = answers[p.slug as keyof typeof answers];
    expect(p.stages?.map(s => s.level)).toEqual(levels);
    expect(p.stages?.map(s => s.prompt)).toEqual(tasks.map(t => t.prompt));
    expect(p.preview).toBe(tasks[0].prompt);
    for (const task of tasks) {
      expect(task.answer.trim() && task.why.trim()).toBeTruthy();
      prompts.add(task.prompt.split(" · ")[1]);
    }
  }
  expect(prompts.size).toBe(8);
  for (const [grade, band] of [[4,"ד"],[5,"ה"],[6,"ו"]] as const) {
    expect(pages).toContain(`/worksheets/grades/${grade}/study-skills`);
    const sheets = gradeSubjectSheets(band, "מיומנויות למידה", entries);
    const union = new Set<string>();
    for (const level of levels) {
      const slugs = new Set(sheets.filter(p => matchWorksheet(p,{level})).map(p=>p.slug));
      expect(slugs.size).toBeGreaterThanOrEqual(10);
      for (const p of papers) expect(slugs.has(p.slug)).toBe(true);
      slugs.forEach(id => union.add(id));
    }
    expect(union).toEqual(new Set(sheets.map(p=>p.slug)));
  }
});

it("separates unaided recall from overall success and checks the library procedure", () => {
  const first = ["אגדח", "בהז", "ו"];
  const second = ["אבגדוח", "ה", "ז"];
  for (const groups of [first, second]) {
    expect([...groups.join("")].sort().join("")).toBe("אבגדהוזח");
    expect(groups[0].length + groups[1].length).toBe(7);
  }
  const newCards = [...second[0]].filter(letter => !first[0].includes(letter));
  expect(newCards).toEqual(["ב", "ו"]);
  const hints = answers["study-hints-g46"];
  expect(hints[2].answer).toContain(newCards.join(", "));
  expect(hints[3].answer).toContain("כרטיסייה ז ואחריה נבדוק את כרטיסייה ה");
  const clues = answers["study-clues-g46"];
  expect(clues[0].answer).toMatch(/סל הירוק.*מחיקת.*מדף/);
  expect(clues[2].answer).toContain("מושאל");
  expect(clues[3].answer).toContain("למדף אחרי מחיקת השם");
  expect(questions[topic][1]).toContain("הסיבה דרשה רמז");
});

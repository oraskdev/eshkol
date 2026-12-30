import questions from "../src/lib/learning/additional-questions.json";
import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "recall-and-review";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g789"));

it("links the same four Hebrew study sheets only to their intended grades", () => {
  const entries = worksheetEntries(worksheets, resources);
  const hubs = gradeSubjectPages().map(page => page.path);
  for (const [grade, band] of [[7, "ז"], [8, "ח"], [9, "ט"]] as const) {
    expect(hubs).toContain(`/worksheets/grades/${grade}/study-skills`);
    const group = gradeSubjectSheets(band, "מיומנויות למידה", entries);
    const union = new Set<string>();
    for (const level of levels) {
      const ids = new Set(group.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
      expect(ids.size).toBeGreaterThanOrEqual(10);
      for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
      for (const id of ids) union.add(id);
    }
    expect(union).toEqual(new Set(group.map(p => p.slug)));
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ז׳–ט׳", subject:"מיומנויות למידה"});
  expect(papers).toHaveLength(4);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(p.subjects).toEqual(["מיומנויות למידה"]);
    expect(entry.subjects).toEqual(["מיומנויות למידה"]);
    expect(entry.band).toBe("ז׳–ט׳");
    for (const band of ["ו", "י"]) expect(matchWorksheet(entry, {band})).toBe(false);
    expect(findTeachingSource(p.slug, topic)?.url).toMatch(/ies\.ed\.gov\/ncee\/wwc\/PracticeGuide\/1$/);
    const tasks = answers[p.slug as keyof typeof answers];
    expect(p.stages?.map(s => s.level)).toEqual(levels);
    expect(p.stages?.map(s => s.prompt)).toEqual(tasks.map(t => t.prompt));
    expect(p.preview).toBe(tasks[0].prompt);
    for (const task of tasks) {
      prompts.add(task.prompt.split(" · ")[1]);
      expect(task.answer.trim()).toBeTruthy();
      expect(task.why.trim()).toBeTruthy();
    }
  }
  expect(prompts.size).toBe(16);
});

it("checks calendar feasibility, error transitions and weighted results independently", () => {
  const numbers = (slug: string) => answers[slug as keyof typeof answers].map(task =>
    task.answer.match(/\d+/g)?.map(Number) ?? []);
  const possible = (dates: number[]) => dates.flatMap(mid =>
    dates.filter(last => mid - 2 >= 3 && last - mid >= 3).map(last => [2,mid,last]));
  expect(possible([2,3,5,6,8])).toEqual([[2,5,8]]);
  expect(possible([2,3,6,8,9])).toEqual([[2,6,9]]);
  expect(numbers("recall-calendar-g789")).toEqual([[2,8,8-2],[3-2,8-3,3],[5],[9,2,6]]);
  const first = ["א","ב","ד"], second = ["ב","ג","ד","ה"];
  expect(numbers("recall-feedback-g789")).toEqual([
    [first.filter(c => second.includes(c)).length],[],[first.length,second.length,second.length-first.length],[]]);
  const rounds = [[4,3],[5,1]];
  expect(numbers("recall-hints-g789")).toEqual([
    rounds.flatMap(([a,b]) => [a,b,8-a-b]), [4+3,5+1,5,4], [...new Set(rounds.map(([a,b]) => 2*a+b))],[]]);
  expect(questions[topic][1]).toBe("הצלחה בעזרת רמז");
});

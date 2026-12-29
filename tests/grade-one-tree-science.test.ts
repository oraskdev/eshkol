import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "tree-season-clues";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g1"));

it("exposes the Grade 1 science hub and ten Hebrew originals at each difficulty", () => {
  const entries = worksheetEntries(worksheets, resources);
  const science = gradeSubjectSheets("א", "מדעים", entries);
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/1/science");
  for (const level of levels) {
    const ids = new Set(science.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
    expect(ids.size).toBeGreaterThanOrEqual(10);
    for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"א׳", subject:"מדעים"});
  expect(papers).toHaveLength(7);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(entry.subjects).toEqual(["מדעים"]);
    expect(entry.band).toBe("א׳");
    expect(matchWorksheet(entry, {band:"ב"})).toBe(false);
    expect(findTeachingSource(p.slug, topic)?.url).toMatch(/science-programmes-of-study#plants$/);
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
  expect(prompts.size).toBe(28);
});

it("keeps the unknown winter distinct from bare branches and checks the sorting key", () => {
  const log = answers["tree-missing-winter-g1"];
  expect(log[2].answer).toBe("קו.");
  expect(log[3].answer).toContain("סימן שאלה");
  const sort = answers["tree-sort-shapes-g1"];
  const leaves = worksheets.find(w => w.slug === "tree-sort-shapes-g1")!.method;
  const rows = [...leaves.matchAll(/עלה ([א-ד]) (עגול|ארוך) ו(ירוק|צהוב)/g)];
  expect(rows).toHaveLength(4);
  const ids = (shape: string, color: string) => rows.filter(([, ,s,c]) =>
    (!shape || s === shape) && (!color || c === color)).map(r => r[1]);
  expect(sort[0].answer).toBe("עלה " + ids("ארוך","צהוב").join("") + ".");
  expect(sort[1].answer).toBe(ids("עגול","").join(" וגם ") + ".");
  expect(sort[2].answer).toContain(ids("","ירוק").join(" עם "));
  expect(ids("","צהוב").length + 1).toBe(3);
  expect(sort[3].answer).toContain("שלושה");
});

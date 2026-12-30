import questions from "../src/lib/learning/additional-questions.json";
import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "paired-bars-comparison";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g456"));

it("links the same four Hebrew graph sheets only to their intended grades", () => {
  const entries = worksheetEntries(worksheets, resources);
  const hubs = gradeSubjectPages().map(page => page.path);
  for (const [grade, band] of [[4, "ד"], [5, "ה"], [6, "ו"]] as const) {
    expect(hubs).toContain(`/worksheets/grades/${grade}/statistics`);
    const group = gradeSubjectSheets(band, "סטטיסטיקה", entries);
    const union = new Set<string>();
    for (const level of levels) {
      const ids = new Set(group.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
      expect(ids.size).toBeGreaterThanOrEqual(10);
      for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
      for (const id of ids) union.add(id);
    }
    expect(union).toEqual(new Set(group.map(p => p.slug)));
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ד׳–ו׳", subject:"סטטיסטיקה"});
  expect(papers).toHaveLength(4);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(p.subjects).toEqual(["סטטיסטיקה"]);
    expect(entry.subjects).toEqual(["סטטיסטיקה"]);
    expect(entry.band).toBe("ד׳–ו׳");
    for (const band of ["ג", "ז"]) expect(matchWorksheet(entry, {band})).toBe(false);
    expect(findTeachingSource(p.slug, topic)?.url).toMatch(/5214818-eng\.htm$/);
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

function values(key: "library" | "orchard" | "rides" | "stage") {
  return answers[`paired-${key}-g456`].map(t => t.answer.match(/[0-9]+/g)?.map(Number) ?? []);
}

it("compares totals separately from the minimum needed to overtake", () => {
  const first = 8 + 4, second = 6 + 10;
  expect(values("library")).toEqual([[8/2, 6/2], [10-4], [first, second, second-first], [10+1-6]]);
  expect(questions[topic][1]).toBe(`${5*4-3*4} כניסות`);
});

it("reconstructs a missing value and preserves the total when reclassifying baskets", () => {
  const plums = 21-12;
  expect(plums-6).toBe(12-9);
  expect(values("orchard")).toEqual([[9/3,6/3],[plums,plums/3],[12-9],[12-3,plums+3]]);
});

it("allows different riders to account for the same total", () => {
  const eastLoss = 20-12;
  expect(eastLoss).toBe(16-8);
  expect(20+8).toBe(12+16);
  expect(values("rides")).toEqual([[8/4,16/4],[16-12],[12+16],[eastLoss]]);
});

it("converts scales and checks every possible common whole-number unit", () => {
  const counts = [6*2,4*2,3*5,2*5];
  const units = Array.from({length: Math.min(...counts)}, (_, i) => i+1)
    .filter(n => counts.every(v => v%n === 0));
  expect(units).toEqual([1]);
  expect(Math.max(...counts)/units[0]).toBeGreaterThan(10);
  expect(values("stage")).toEqual([counts.slice(0,2),[counts[2]-counts[0]],
    [Math.floor(counts[2]/2),counts[3]/2],[units[0],Math.max(...counts)]]);
  expect(answers["paired-stage-g456"][2].answer).toContain("7 וחצי");
});

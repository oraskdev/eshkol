import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";

const topic = "planetary-years";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g46"));

it("offers distinct Hebrew planetary orbit tasks in each grade from 4 to 6 only", () => {
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ד׳–ו׳", subject:"מדע וחלל"});
  const entries = worksheetEntries();
  const pages = gradeSubjectPages().map(page => page.path);
  expect(papers).toHaveLength(2);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(p.subjects).toEqual(["מדע וחלל"]);
    expect(entry.subjects).toEqual(["מדע וחלל", "מדעים"]);
    expect(entry.band).toBe("ד׳–ו׳");
    for (const band of ["ג","ז","אקדמיה","גן 5–6"]) expect(matchWorksheet(entry,{band})).toBe(false);
    expect(findTeachingSource(p.slug,topic)?.url).toMatch(/spaceplace\.nasa\.gov\/years-on-other-planets\/en\/$/);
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
    expect(pages).toContain(`/worksheets/grades/${grade}/space-science`);
    const sheets = gradeSubjectSheets(band, "מדע וחלל", entries);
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

it("checks the observation windows and the first unique double bell by counting events", () => {
  const times = Array.from({length: 731}, (_, i) => i);
  const bells = (period: number, end: number, start = 0) =>
    times.filter(t => t > start && t <= end && t % period === 0);
  const log = answers["orbit-log-g46"];
  for (const t of bells(88, 300)) expect(log[0].answer).toContain(String(t));
  for (const t of [200 % 88, 88 - 200 % 88]) expect(log[1].answer).toContain(String(t));
  expect(bells(88, 190, 100)).toEqual([176]);
  for (const t of [176, 100 + 88]) expect(log[2].answer).toContain(String(t));
  expect(bells(88, 180, 80)).toEqual([88, 176]);
  expect(log[3].answer).toContain(String(80 + 2 * 88));

  const labels = answers["orbit-labels-g46"];
  const periods = [225, 365, 687];
  expect(periods.filter(p => !bells(p, 400).length)).toEqual([687]);
  expect(labels[0].answer).toContain("רק מאדים");
  expect(687 - 322).toBe(365);
  expect(labels[1].answer).toContain(String(365 - 225));
  const events = periods.map(p => bells(p, 700));
  expect(events.filter(group => group.length === 1)).toHaveLength(2);
  expect(labels[2].answer).toContain("אין זיהוי יחיד");
  for (const t of events.flat()) expect(labels[2].answer).toContain(String(t));
  const earliest = times.find(t => {
    const counts = periods.map(p => Math.floor(t / p));
    return counts.every(n => n > 0) && counts.filter(n => n === 2).length === 1;
  });
  expect(labels[3].answer).toContain(String(earliest));
  expect(questions[topic][1]).toContain(String(500 % 225));
});

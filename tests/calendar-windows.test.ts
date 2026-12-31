import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lesson = "hebrew-cycle-windows";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const ids = ["archive-month-tabs-g789", "calendar-sequence-g789"] as const;

it("links both Hebrew calendar papers to the same-age lesson and records each stage", () => {
  expect(resources.find(r => r.slug === lesson)).toMatchObject({ subject: "לוח השנה", band: "ז׳–ט׳" });
  const entries = worksheetEntries();
  const tasks = new Set<string>();
  for (const slug of ids) {
    const paper = worksheets.find(p => p.slug === slug)!;
    const entry = entries.find(e => e.slug === slug)!;
    expect(entry).toMatchObject({ topic: lesson, band: "ז׳–ט׳", levels, subjects: ["לוח השנה"] });
    for (const band of ["ו", "י", "גן 5–6", "אקדמיה"]) expect(matchWorksheet(entry, { band })).toBe(false);
    expect(findTeachingSource(slug, lesson)?.url).toBe("https://www.sefaria.org/Mishneh_Torah,_Sanctification_of_the_New_Month.6");
    expect(paper.preview).toBe(answers[slug][0].prompt);
    expect(paper.stages).toEqual(answers[slug].map(({ prompt }, i) => ({ level: levels[i], prompt })));
    for (const task of answers[slug]) {
      tasks.add(task.prompt.split(" · ")[1]);
      expect(task.answer.trim() && task.why.trim()).toBeTruthy();
    }
  }
  expect(tasks.size).toBe(8);
  const pages = gradeSubjectPages().filter(p => p.subject.slug === "hebrew-calendar");
  expect(pages.map(p => p.grade.band)).toEqual(["ז", "ח", "ט"]);
  for (const { grade, path } of pages) {
    expect(measurementRevisions[path]).toBeTruthy();
    const papers = gradeSubjectSheets(grade.band, "לוח השנה", entries);
    const union = new Set<string>();
    for (const level of levels) {
      const set = new Set(papers.filter(p => matchWorksheet(p, { level })).map(p => p.slug));
      expect(set.size).toBeGreaterThanOrEqual(10);
      for (const id of ids) expect(set.has(id)).toBe(true);
      for (const id of set) union.add(id);
    }
    expect(union).toEqual(new Set(papers.map(p => p.slug)));
  }
});

it("checks both six-year orders across the cycle boundary and reconstructs the journals from their pages", () => {
  const cycle = Array.from({ length: 19 }, (_, index) => [3, 6, 8, 11, 14, 17, 19].includes(index + 1) ? 13 : 12);
  const months = (first: number, count = 6) => cycle.concat(cycle).slice(first - 1, first - 1 + count);
  const total = (first: number, count = 6) => months(first, count).reduce<number>((a, b) => a + b, 0);
  const [archive, journals] = ids.map(id => answers[id]);
  const numbers = (s: string) => s.match(/\d+/g)!.map(Number);
  expect(numbers(archive[0].answer)).toEqual([16, 17, 18, 19, 1, 2, 17, 19]);
  expect(numbers(archive[1].answer)).toEqual([total(16), 4 * 12, 2 * 13]);
  expect(numbers(archive[2].answer)).toEqual([Math.ceil(total(16) / 15) * 15]);
  expect(numbers(archive[3].answer)).toEqual([16, 3, total(17)]);
  expect(questions[lesson][1]).toContain(String(total(18, 3)));
  const starts = [3, 6, 8, 17, 19];
  const fits = (...pages: number[]) => starts.filter(first => pages.every((n, i) => months(first)[i] === n));
  expect(fits(13, 12)).toEqual(starts);
  expect(fits(13, 12, 12)).toEqual([3, 8, 19]);
  const prefix = [13, 12, 12, 13, 12];
  expect(fits(...prefix)).toEqual([3, 8, 19]);
  expect(fits(...prefix, 13)).toEqual([3]);
  expect(fits(...prefix, 12)).toEqual([8, 19]);
  expect(numbers(journals[3].answer)).toEqual([3, 4, 5, 6, 7, 8, 12, 8, 19]);
  expect([total(2, 2) + 1 - 24, total(6, 3), total(7, 3), total(2, 5), total(3, 5)]).toEqual([2, 38, 37, 62, 62]);
});

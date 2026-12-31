import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lesson = "students-have-a-say";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const ids = ["yard-committee-g56", "private-notes-g56"] as const;

it("links both Hebrew civics papers to the same-age lesson and records each stage", () => {
  expect(resources.find(r => r.slug === lesson)).toMatchObject({ subject: "אזרחות", band: "ה׳–ו׳" });
  const entries = worksheetEntries();
  const tasks = new Set<string>();
  for (const slug of ids) {
    const paper = worksheets.find(p => p.slug === slug)!;
    const entry = entries.find(e => e.slug === slug)!;
    expect(entry).toMatchObject({ topic: lesson, band: "ה׳–ו׳", levels, subjects: ["אזרחות"] });
    for (const band of ["ד", "ז", "גן 5–6", "אקדמיה"]) expect(matchWorksheet(entry, { band })).toBe(false);
    expect(findTeachingSource(slug, lesson)?.url).toBe("https://www.unicef.org/child-rights-convention/convention-text");
    expect(paper.preview).toBe(answers[slug][0].prompt);
    expect(paper.stages).toEqual(answers[slug].map(({ prompt }, i) => ({ level: levels[i], prompt })));
    for (const task of answers[slug]) {
      tasks.add(task.prompt.split(" · ")[1]);
      expect(task.answer.trim() && task.why.trim()).toBeTruthy();
    }
  }
  expect(tasks.size).toBe(8);
  const pages = gradeSubjectPages().filter(p => p.subject.slug === "civics");
  expect(pages.map(p => p.grade.band)).toEqual(["ה", "ו"]);
  for (const { grade, path } of pages) {
    expect(measurementRevisions[path]).toBeTruthy();
    const papers = gradeSubjectSheets(grade.band, "אזרחות", entries);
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

it("checks both days against the choir's availability and both requests against the public notice", () => {
  const yard = answers["yard-committee-g56"];
  expect(yard[0].answer).toMatch(/משחק כדור.*שמונה.*לזוז.*קריאה.*שלושה.*שקט/);
  expect(yard[1].answer).toMatch(/אין לנו מידע.*אחרי החזרה.*לפני ההחלטה/);
  expect(yard[2].answer).toMatch(/בראשונה נשחק ובשנייה נקרא/);
  const days = yard[3].answer.split(". ").slice(0, 2).map(s => s.match(/משחק|קריאה/g)!);
  expect(days).toHaveLength(2);
  for (const day of [...days, days.map(d => d[1])]) expect([...day].sort()).toEqual(["משחק", "קריאה"]);
  const notes = answers["private-notes-g56"];
  expect(notes[0].answer).toMatch(/דנה.*הכנרת היחידה/);
  for (const { answer } of notes.slice(1)) expect(answer).not.toMatch(/דנה|כנר|כינור|תזמורת/);
  expect(notes[1].answer).toMatch(/תיקים.*מעבר/);
  expect(notes[2].answer).toMatch(/נמוך.*קיר הפנוי.*מעבר רחב/);
  expect(notes[3].answer).toMatch(/בלי עזרה.*להנמיך.*נבדוק שוב/);
  expect(questions[lesson][1]).toMatch(/לפני ההסעות.*שני בהפסקה/);
});

import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import questions from "../src/lib/learning/additional-questions.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lesson = "arabic-rights-close-reading";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const ids = [
  "arabic-news-verbs-g1012",
  "arabic-joining-g1012",
  "arabic-school-scope-g1012",
  "arabic-science-reference-g1012",
] as const;

it("links four Arabic reading papers to the same-age lesson and records each stage", () => {
  expect(resources.find(r => r.slug === lesson)).toMatchObject({ subject: "ערבית", band: "י׳–י״ב" });
  const entries = worksheetEntries();
  const tasks = new Set<string>();
  for (const slug of ids) {
    const paper = worksheets.find(p => p.slug === slug)!;
    const entry = entries.find(e => e.slug === slug)!;
    expect(entry).toMatchObject({ topic: lesson, band: "י׳–י״ב", levels, subjects: ["ערבית"] });
    for (const band of ["ו", "ט", "גן 5–6", "אקדמיה"]) expect(matchWorksheet(entry, { band })).toBe(false);
    expect(findTeachingSource(slug, lesson)?.url).toBe("https://www.ohchr.org/en/human-rights/universal-declaration/translations/arabic");
    expect(paper.preview).toBe(answers[slug][0].prompt);
    expect(paper.stages).toEqual(answers[slug].map(({ prompt }, i) => ({ level: levels[i], prompt })));
    for (const task of answers[slug]) {
      tasks.add(task.prompt.split(" · ")[1]);
      expect(task.answer.trim() && task.why.trim()).toBeTruthy();
    }
  }
  expect(tasks.size).toBe(16);
  // The catalog infers script from titles. Hebrew instructions can quote Arabic words.
  const hebrew = new Set(worksheets.filter(w => !w.lang).map(w => w.slug));
  const pages = gradeSubjectPages().filter(p => p.subject.slug === "arabic" && ["10", "11", "12"].includes(p.grade.slug));
  expect(pages.map(p => p.grade.band)).toEqual(["י", "יא", "יב"]);
  for (const { grade, path } of pages) {
    expect(measurementRevisions[path]).toBeTruthy();
    const papers = gradeSubjectSheets(grade.band, "ערבית", entries).filter(p => hebrew.has(p.slug));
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

it("keeps the Arabic evidence in the printed instructions and reconstructs the edits", () => {
  const [news, club, school, science] = ids.map(id => worksheets.find(w => w.slug === id)!);
  expect(news.method).toContain("وتلقيها وإذاعتها");
  expect(club.method).toContain("لا يجوز إرغام أحد على الانضمام إلى جمعية ما");
  expect(school.method).toContain("على الأقل بالمجان");
  expect(science.method).toContain("المساهمة في التقدم العلمي والاستفادة من نتائجه");

  for (const verb of ["تلقي", "إذاعة"]) {
    expect(answers[ids[0]][1].answer).toContain(verb + " الأنباء والأفكار");
  }
  const deleted = "إرغام أحد على";
  expect(answers[ids[1]][3].answer).toContain(deleted);
  expect(answers[ids[1]][3].prompt).toContain("لا يجوز إرغام أحد على الانضمام إلى جمعية ما".replace(deleted + " ", ""));
  expect(answers[ids[2]][2].answer).toContain("לפחות");
  expect(answers[ids[3]][3].answer).toContain("الاستفادة من نتائج التقدم العلمي");
  expect(questions[lesson][1]).toBe("הן בתשלום");
});

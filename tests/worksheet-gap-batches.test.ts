import { expect, it } from "vitest";
import index from "../src/lib/learning/worksheet-index.json";
import answers from "../src/lib/learning/worksheet-answers.json";
import facets from "../src/lib/learning/catalogue-facets.json";
import { findResource } from "../src/lib/learning/catalog";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

// Coverage-gap batches (slugs ending in -g<number>): graded sheets written to bring a
// grade/subject/level filter up to ten worksheets. Each must be complete and answerable.
type Stage = { level: string; prompt: string };
type Sheet = (typeof index)[number] & { stages: Stage[]; subjects: string[]; preview: string };
const batch = index.filter((w) => /-g\d+$/.test(w.slug)) as Sheet[];
const key = answers as Record<string, { prompt: string; answer: string; why: string }[]>;
const SPECIALTIES = ["הסתברות", "אופטימיזציה", "גאומטריה אנליטית", "אלגוריתמים"];

it("gives every coverage-gap worksheet four graded stages, an existing lesson and a worked answer per stage", () => {
  expect(batch.length).toBeGreaterThanOrEqual(18);
  expect(new Set(batch.map((w) => w.title)).size).toBe(batch.length);
  for (const w of batch) {
    const lesson = findResource(w.topic);
    expect(lesson, w.slug + " topic").toBeTruthy();
    // The lesson's own subject comes first; a lab sheet may add one specialist subject it practises.
    expect(w.subjects[0], w.slug).toBe(lesson!.subject);
    expect(w.subjects.length, w.slug).toBeLessThanOrEqual(2);
    if (w.subjects[1]) expect(SPECIALTIES, w.slug).toContain(w.subjects[1]);
    expect(w.level).toBe("מדורג");
    expect(w.stages.map((s: Stage) => s.level), w.slug).toEqual(facets.levels);
    for (const s of w.stages) expect(s.prompt.startsWith(s.level + " · "), w.slug).toBe(true);
    expect(w.preview).toBe(w.stages[0].prompt);
    expect(w.intro.length).toBeGreaterThan(20);
    expect(w.method.length).toBeGreaterThan(60);
    const rows = key[w.slug];
    expect(rows.map((r) => r.prompt), w.slug).toEqual(w.stages.map((s: Stage) => s.prompt));
    for (const r of rows) {
      expect(r.answer.trim().length, w.slug).toBeGreaterThan(0);
      expect(r.why.trim().length, w.slug).toBeGreaterThan(10);
    }
  }
});

it("counts each coverage-gap worksheet in all four difficulty filters", () => {
  const entries = new Map(worksheetEntries().map((e) => [e.slug, e]));
  for (const w of batch) expect(entries.get(w.slug)!.levels, w.slug).toEqual(facets.levels);
});

import { expect, it } from "vitest";
import { findResource, resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import questions from "../src/lib/learning/additional-questions.json";

// Hebrew lessons for three subject and age groups that had only Russian-language lessons.
const lessons = [
  {
    slug: "test-prep-split-over-days",
    subject: "מיומנויות למידה",
    band: "ד׳–ו׳",
    source: "https://en.wikipedia.org/wiki/Study_skills",
  },
  {
    slug: "spaced-repetition-self-testing-schedule",
    subject: "מיומנויות למידה",
    band: "י׳–י״ב",
    source: "https://en.wikipedia.org/wiki/Spaced_repetition",
  },
  {
    slug: "hebrew-month-lengths-molad",
    subject: "לוח השנה",
    band: "ז׳–ט׳",
    source: "https://he.wikipedia.org/wiki/%D7%94%D7%9C%D7%95%D7%97_%D7%94%D7%A2%D7%91%D7%A8%D7%99",
  },
];
const bank = questions as Record<string, string[]>;

it("lists a Hebrew lesson for each study-skills and calendar group that had none", () => {
  for (const { slug, subject, band } of lessons) {
    const lesson = findResource(slug) as (typeof resources)[number] & { lang?: string };
    expect(lesson).toMatchObject({ slug, subject, band });
    expect(lesson.lang).toBeUndefined();
    for (const text of [lesson.title, lesson.intro, lesson.example, lesson.method, lesson.pitfall]) {
      expect(text).toMatch(/[א-ת]/);
      expect(text).not.toMatch(/[—–]|[\u0591-\u05BD\u05BF-\u05C7]/);
    }
    const others = resources.filter((r) => r.subject === subject && r.band === band && !("lang" in r && r.lang));
    expect(others.map((r) => r.slug)).toContain(slug);
    expect(measurementRevisions["/learn/" + slug]).toBe("2026-12-23");
  }
});

it("gives each lesson one check question with three distinct options and a documented source", () => {
  for (const { slug, source } of lessons) {
    const row = bank[slug];
    expect(row).toHaveLength(5);
    expect(new Set(row.slice(1, 4)).size).toBe(3);
    expect(row[4].length).toBeGreaterThan(40);
    expect(findTeachingSource(slug)).toMatchObject({
      lesson: slug,
      url: source,
      checkedAt: "2026-12-23",
      sourceSha256: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
  }
});

it("keeps the arithmetic in the lesson examples and questions consistent", () => {
  // Test preparation: 12 pages over three study days, four sessions of 20 minutes; 20 pages over four days.
  expect(12 / 3).toBe(4);
  expect(4 * 20).toBe(80);
  expect(bank["test-prep-split-over-days"][1]).toBe(20 / 4 + " עמודים");
  // Spaced repetition: gaps of 1, 2, 4 and 8 days after first study on the 1st and on the 3rd of a month.
  const reviews = (start: number) => [1, 2, 4, 8].map(((day) => (gap: number) => (day += gap))(start));
  expect(reviews(1)).toEqual([2, 4, 8, 16]);
  expect(bank["spaced-repetition-self-testing-schedule"][1]).toBe("ב־" + reviews(3)[3] + " ביוני");
  // Hebrew months in a regular year, Tishrei to Elul, alternate 30 and 29 days.
  const regular = Array.from({ length: 12 }, (_, i) => (i % 2 ? 29 : 30));
  expect(regular.reduce((a, b) => a + b, 0)).toBe(354);
  expect(bank["hebrew-month-lengths-molad"][1]).toBe(regular.slice(0, 4).reduce((a, b) => a + b, 0) + " ימים");
  // The fixed interval between two calculated molads: 29 days, 12 hours and 793 of 1,080 parts of an hour.
  const parts = 29 * 24 * 1080 + 12 * 1080 + 793;
  expect(Math.floor((793 * 60) / 1080)).toBe(44);
  expect(parts % (7 * 24 * 1080)).toBe(24 * 1080 + 12 * 1080 + 793);
  expect((12 * parts) / (24 * 1080)).toBeGreaterThan(354.36);
  expect((12 * parts) / (24 * 1080)).toBeLessThan(354.375);
});

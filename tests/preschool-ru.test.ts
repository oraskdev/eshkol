import { expect, it } from "vitest";
import { groupRussianLessons, russianMaterials } from "../src/lib/learning/russian";
import { russianPlay } from "../src/lib/learning/preschool-ru";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import questions from "../src/lib/learning/additional-questions.json";
import explanations from "../src/lib/learning/lesson-explanations.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lessons = {
  "ru-preschool-count-once": ["גן 4–5", "Пять"],
  "ru-preschool-match-pairs": ["גן 5–6", "Две тарелки"],
  "ru-preschool-repeat-a-pattern": ["גן 4–5", "Цветок, лист"],
};

it("publishes the preschool activities with the right age, source and worked answers", () => {
  const { lessons: catalog } = russianMaterials();
  const { preschool, school } = groupRussianLessons(catalog);
  expect(preschool.map(r => r.slug)).toEqual(expect.arrayContaining(Object.keys(lessons)));
  expect(preschool.length + school.length).toBe(catalog.length);
  for (const slug of Object.keys(lessons) as (keyof typeof lessons)[]) {
    const [band, key] = lessons[slug];
    expect(catalog.find(r => r.slug === slug)).toMatchObject({ band, lang: "ru" });
    expect(findTeachingSource(slug)?.url).toContain("ies.ed.gov/ncee/wwc/");
    expect(measurementRevisions["/learn/" + slug]).toBeTruthy();
    expect(questions[slug][1]).toBe(key);
    expect(new Set(questions[slug].slice(1, 4)).size).toBe(3);
    expect(explanations[slug].steps).toHaveLength(3);
    expect(russianPlay[slug]).toHaveLength(3);
    for (const round of russianPlay[slug]!) {
      expect(round.choices.filter(c => c === round.answer)).toHaveLength(1);
      expect(round.spoken && round.reason && round.hint).toBeTruthy();
    }
  }
});

it("counts each visible symbol once and compares rows using unmatched objects", () => {
  for (const round of russianPlay["ru-preschool-count-once"]!) {
    expect(Number(round.answer)).toBe(round.picture.match(/★/g)?.length);
  }
  const pairs = russianPlay["ru-preschool-match-pairs"]!;
  expect(pairs.map(({ picture }) => {
    const [a, b] = picture.split("\n");
    return a.split(" ").length - b.split(" ").length;
  })).toEqual([1, -2, 1]);
  expect(pairs.map(r => r.answer)).toEqual(["Треугольник", "2", "Один круг"]);
});

it("reconstructs the missing terms from the first pair, including a gap inside a pattern", () => {
  const names: Record<string, string> = { "●": "круг", "■": "квадрат", "★": "звезда", "▲": "треугольник" };
  for (const r of russianPlay["ru-preschool-repeat-a-pattern"]!) {
    const row = r.picture.split(" ");
    const missing = row.flatMap((s,i) => s === "?" ? [names[row[i % 2]]] : []);
    expect(r.answer.toLowerCase()).toBe(missing.join(" и "));
  }
});

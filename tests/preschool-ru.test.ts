import { expect, it } from "vitest";
import { groupRussianLessons, russianMaterials } from "../src/lib/learning/russian";
import { russianPlay } from "../src/lib/learning/preschool-ru";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import questions from "../src/lib/learning/additional-questions.json";
import explanations from "../src/lib/learning/lesson-explanations.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lessons = {
  "ru-preschool-sort-shapes": ["גן 3–4", "Квадрат"],
  "ru-preschool-picture-votes": ["גן 4–5", "На два"],
  "ru-preschool-hidden-stars": ["גן 5–6", "Четыре"],
  "ru-preschool-count-once": ["גן 4–5", "Пять"],
  "ru-preschool-match-pairs": ["גן 5–6", "Две тарелки"],
  "ru-preschool-repeat-a-pattern": ["גן 4–5", "Цветок, лист"],
  "ru-preschool-above-below": ["גן 3–4", "Солнце"],
  "ru-preschool-turn-a-triangle": ["גן 4–5", "Три"],
  "ru-preschool-measure-paths": ["גן 5–6", "Пять"],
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

it("reads the floors relative to the named shape even when the occupants swap", () => {
  const [above, below, star] = russianPlay["ru-preschool-above-below"]!;
  expect(above.picture.split("\n")).toEqual(["●", "■"]);
  expect(below.picture.split("\n")).toEqual(["■", "●"]);
  expect([above.answer, below.answer]).toEqual(["Круг", "Круг"]);
  expect(star.picture.split("\n").indexOf("★")).toBeGreaterThan(star.picture.split("\n").indexOf("▲"));
  expect(star.answer).toBe("Под треугольником");
});

it("checks the triangles by side count and measures the drawn paths by unit intervals", () => {
  const sides: Record<string, number> = { "◆": 4, "■": 4, "▶": 3, "▼": 3, "▲": 3, "◀": 3 };
  const [position, count, rotated] = russianPlay["ru-preschool-turn-a-triangle"]!;
  const edges = (picture: string) => picture.split(" ").map(s => sides[s]);
  expect(edges(position.picture)).toEqual([4, 3]);
  expect(position.answer).toBe("Справа");
  expect(edges(count.picture).filter(n => n === 3)).toHaveLength(2);
  expect(count.answer).toBe("Два");
  expect(edges(rotated.picture)).toEqual([3, 3, 3]);
  expect(rotated.answer).toBe("Любая из трёх");
  const paths = russianPlay["ru-preschool-measure-paths"]!;
  const [[a, b], [c, d], [e, f]] = paths.map(r => r.picture.split("\n").map(row => row.split(" ")));
  expect(b.length).toBeGreaterThan(a.length);
  expect(d.filter(t => t === "□")).toHaveLength(1);
  expect(d.map(() => "■")).toEqual(c);
  expect(d).toHaveLength(4);
  expect(e.length - f.length).toBe(3);
  expect(paths.map(r => r.answer)).toEqual(["Нижняя", "Четыре", "Три"]);
});

it("checks the sort rule, the position of both squares and the printed exception", () => {
  const [left, three, edges] = russianPlay["ru-preschool-sort-shapes"]!;
  const names: Record<string, string> = { "▲": "Треугольник", "■": "Квадрат", "●": "Круг" };
  expect(left.picture.split(" ").filter(s => s !== "●").map(s => names[s])).toEqual([left.answer]);
  expect(three.picture.split(" ").filter(s => s === "▲").map(s => names[s])).toEqual([three.answer]);
  expect(edges.picture.split(" ")).toEqual(["■", "▲", "■"]);
  expect(edges.answer).toBe("По краям");
  expect(questions["ru-preschool-sort-shapes"][1]).toBe(names["■"]);
});

it("recounts the votes from the two rows and computes the hidden part from each whole", () => {
  const charts = russianPlay["ru-preschool-picture-votes"]!;
  const rows = charts.map(r => {
    expect(r.labels).toHaveLength(2);
    return r.picture.split("\n").map(line => line.split(" ").filter(s => s === "●").length);
  });
  expect(charts[0].answer).toBe(charts[0].labels![rows[0].indexOf(Math.max(...rows[0]))]);
  expect(rows[1][0]).toBe(rows[1][1]);
  expect(charts[1].answer).toBe("Поровну");
  expect(Number(charts[2].answer)).toBe(rows[2][0] + rows[2][1]);
  const rounds = russianPlay["ru-preschool-hidden-stars"]!;
  expect(rounds.map(r => r.total)).toEqual([3, 4, 5]);
  for (const r of rounds) {
    expect(r.picture.split(" ").every(s => s === "★")).toBe(true);
    expect(Number(r.answer) + r.picture.split(" ").length).toBe(r.total);
  }
  expect(questions["ru-preschool-picture-votes"][1]).toBe(["", "На один", "На два"][4 - 2]);
  expect(questions["ru-preschool-hidden-stars"][1]).toBe(["", "Одна", "Две", "Три", "Четыре"][5 - 1]);
});

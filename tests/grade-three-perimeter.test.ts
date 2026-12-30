import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "perimeter-around-the-edge";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g3"));

it("exposes the Grade 3 geometry hub and ten Hebrew originals at each difficulty", () => {
  const entries = worksheetEntries(worksheets, resources);
  const geometry = gradeSubjectSheets("ג", "גאומטריה", entries);
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/3/geometry");
  for (const level of levels) {
    const ids = new Set(geometry.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
    expect(ids.size).toBeGreaterThanOrEqual(10);
    for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ג׳", subject:"גאומטריה"});
  expect(papers).toHaveLength(4);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(p.subjects).toEqual(["גאומטריה"]);
    expect(entry.subjects).toEqual(["גאומטריה", "מתמטיקה"]);
    expect(entry.band).toBe("ג׳");
    for (const band of ["ב", "ד"]) expect(matchWorksheet(entry, {band})).toBe(false);
    expect(findTeachingSource(p.slug, topic)?.url).toMatch(/Math_Standards1\.pdf$/);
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

it("checks the four hidden lengths and route totals", () => {
  const ribbon = answers["perimeter-ribbon-g3"];
  const trail = answers["perimeter-trail-g3"];
  const perimeter = (a: number, b: number) => 2 * (a + b);
  expect(ribbon[0].answer).toContain(`ההיקף ${perimeter(8, 3)} ס״מ`);
  expect(ribbon[1].answer).toMatch(new RegExp(`^${28 / 2 - 9} ס״מ`));
  expect(ribbon[2].answer).toContain(`יישארו ${30 - perimeter(7, 5) - 4} ס״מ`);
  expect(perimeter(9, 6)).toBe(perimeter(11, 4));
  expect(ribbon[3].answer).toContain(`11 על 4 ס״מ וההיקף נשאר ${perimeter(9, 6)}`);
  expect(trail[0].answer).toContain(`ההקפה היא ${6 + 8 + 10}`);
  expect(trail[1].answer).toContain(`באורך ${32 - (7 + 5 + 8 + 6)} מטרים`);
  expect(trail[2].answer).toContain(`יישארו ${35 - (9 + 7 + 8 + 6 - 2)}`);
  expect(trail[3].answer).toContain(`${2 * 6} קטעים והולכים ${2 * 6 * 4}`);
});

it("counts exposed edges and enumerates the garden designs up to rotation", () => {
  function boundary(rows: string[]) {
    let n = 0;
    rows.forEach((row, y) => [...row].forEach((tile, x) => {
      if (tile === "#") for (const [dx, dy] of [[0,1],[1,0],[0,-1],[-1,0]]) {
        if (rows[y + dy]?.[x + dx] !== "#") n++;
      }
    }));
    return n;
  }
  const tiles = answers["perimeter-tiles-g3"];
  const corner = boundary([".#","##"]);
  const square = boundary(["##","##"]);
  expect(tiles[0].answer).toContain(`הוא ${boundary(["##"])}`);
  expect(tiles[1].answer).toContain(`ההיקף ${boundary(["###"])}`);
  expect(corner).toBe(boundary(["###"]));
  expect(tiles[2].answer).toContain(`חוסכים ${boundary(["####"]) - square}`);
  expect(corner).toBe(square);
  expect(tiles[3].answer).toContain(`נשאר ${square}`);
  const beds = answers["perimeter-gardens-g3"];
  expect(beds[0].answer).toContain(`${2 * 4} משבצות ו־${boundary(["####","####"])}`);
  expect(beds[1].answer).toContain(`ב־${2 * 4 - 1 * 5} מטרים רבועים`);
  expect(boundary(["######","######"])).toBeGreaterThan(15);
  expect(15 - boundary(["####","####","####"])).toBe(1);
  expect(beds[2].answer).toContain("3 על 4. יישאר מטר אחד");
  const designs: string[] = [], areas: number[] = [];
  for (let w = 1; w <= 8; w++) for (let h = w; h <= 8; h++) {
    if (boundary(Array(h).fill("#".repeat(w))) === 16) {
      designs.push(`${w} על ${h}`);
      areas.push(w * h);
    }
  }
  expect(beds[3].answer).toContain(designs.join(", "));
  expect(beds[3].answer).toContain(`שטח של ${Math.max(...areas)} מטרים רבועים`);
});

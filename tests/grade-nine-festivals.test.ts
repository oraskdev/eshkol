import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "festival-month-messengers";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g9"));

it("exposes the Grade 9 holidays hub and ten Hebrew originals at each difficulty", () => {
  const entries = worksheetEntries(worksheets, resources);
  const holidays = gradeSubjectSheets("ט", "חגים ומועדים", entries);
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/9/holidays");
  for (const level of levels) {
    const ids = new Set(holidays.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
    expect(ids.size).toBeGreaterThanOrEqual(10);
    for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"ט׳", subject:"חגים ומועדים"});
  expect(papers).toHaveLength(7);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(entry.subjects).toEqual(["חגים ומועדים"]);
    expect(entry.band).toBe("ט׳");
    for (const band of ["ח", "י"]) expect(matchWorksheet(entry, {band})).toBe(false);
    expect(findTeachingSource(p.slug, topic)?.url).toMatch(/Mishnah_Rosh_Hashanah\.1\.3-2\.4\?lang=he$/);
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
  expect(prompts.size).toBe(28);
});

it("reconstructs the beacon route from its endpoints and checks the return times", () => {
  const method = (slug: string) => papers.find(p => p.slug === slug)!.method;
  const cards = [...method("festival-relay-g9").matchAll(/([א-ד]) – מ(.+?) ל([^.]*)\./g)]
    .map(([, id, from, to]) => ({ id, from, to }));
  expect(cards).toHaveLength(4);
  const order: string[] = [];
  let stop = "הר המשחה";
  for (let step = 0; step < cards.length; step++) {
    const card = cards.find(c => c.from === stop)!;
    order.push(card.id);
    stop = card.to;
  }
  expect(stop).toBe("בית בלתין");
  expect(answers["festival-relay-g9"][1].answer).toContain(order.join(", "));
  const journal = answers["festival-acknowledge-g9"];
  const [a, b, c, changed] = [...(method("festival-acknowledge-g9") + journal[2].prompt)
    .matchAll(/בדקה (\d+)/g)].map(m => Number(m[1]));
  expect([b - a, c - b]).toEqual([3, 4]);
  expect(journal[2].answer).toBe(`בדקה ${changed + c - b}.`);
});

it("follows the two month lists and the inclusive count to the festival", () => {
  const base = ["ניסן", "אב", "אלול", "תשרי", "כסלו", "אדר"];
  const testimony = ["ניסן", "תשרי"];
  const both = base.filter(m => testimony.includes(m));
  expect(answers["festival-two-lists-g9"][0].answer).toBe(both.join(" ו") + ".");
  expect(new Set([...base, ...testimony]).size).toBe(6);
  const days = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
  const day = (start: number, date: number) => days[(start + date - 1) % days.length];
  const calendar = answers["festival-offset-g9"];
  expect(calendar[1].answer).toBe(`בגפן יום ${day(1, 15)} ובתאנה יום ${day(2, 15)}.`);
  expect(calendar[2].answer).toBe(`ביום ${day(1, 14)} במקום ביום ${day(2, 14)}.`);
});

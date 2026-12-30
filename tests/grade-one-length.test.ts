import questions from "../src/lib/learning/additional-questions.json";
import { expect, it } from "vitest";
import { gradeSubjectPages, gradeSubjectSheets } from "../src/lib/learning/grade-subjects";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { worksheetEntries, matchWorksheet } from "../src/lib/learning/worksheet-filters";
import { resources } from "../src/lib/learning/catalog";
import answers from "../src/lib/learning/worksheet-answers.json";

const topic = "compare-length-paper-strip";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];
const papers = worksheets.filter(p => p.topic === topic && p.slug.endsWith("-g1"));

it("exposes the Grade 1 measurement hub and ten Hebrew originals at each difficulty", () => {
  const entries = worksheetEntries(worksheets, resources);
  const measurement = gradeSubjectSheets("א", "מדידה וזמן", entries);
  expect(gradeSubjectPages().map(p => p.path)).toContain("/worksheets/grades/1/measurement");
  for (const level of levels) {
    const ids = new Set(measurement.filter(p => matchWorksheet(p, {level})).map(p => p.slug));
    expect(ids.size).toBeGreaterThanOrEqual(10);
    for (const paper of papers) expect(ids.has(paper.slug)).toBe(true);
  }
  expect(resources.find(r => r.slug === topic)).toMatchObject({band:"א׳", subject:"מדידה וזמן"});
  expect(papers).toHaveLength(4);
  const prompts = new Set<string>();
  for (const p of papers) {
    const entry = entries.find(e => e.slug === p.slug)!;
    expect(p.subjects).toEqual(["מדידה וזמן"]);
    expect(entry.subjects).toEqual(["מדידה וזמן"]);
    expect(entry.band).toBe("א׳");
    for (const band of ["ב", "ג"]) expect(matchWorksheet(entry, {band})).toBe(false);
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

function numbers(key: "train" | "bridge" | "ribbons" | "footprints") {
  return answers[`length-${key}-g1`].map(t => t.answer.match(/\d+/g)?.map(Number) ?? []);
}

it("counts train units separately from contact lines", () => {
  const blocks = ["red", "red", "red", "blue", "blue"];
  const contacts = blocks.filter((_, i) => i > 0);
  expect(numbers("train")).toEqual([[blocks.length], [7 - 4], [8 - 6], [contacts.length, blocks.length]]);
});

it("repairs missing or doubled squares without counting a position twice", () => {
  const missing = [1, 2, 3, 4].filter(n => ![1, 2, 4].includes(n));
  const row = [1, 2, 3, 3, 4, 5, 6];
  const repaired = [1, 2, 3, 4, 4, 5, 6, 7];
  repaired[4] = 8;
  expect(numbers("bridge")).toEqual([missing, [5 + 1], [new Set(row).size], [new Set(repaired).size]]);
});

it("compares the ribbons from a common start and enumerates every whole length", () => {
  const labels = [["כחול", 6], ["לבן", 4], ["סגול", 7]] as const;
  const order = [...labels].sort((a, b) => a[1] - b[1]).map(([name]) => name);
  expect(answers["length-ribbons-g1"][1].answer).toBe(order.join(", ") + ".");
  const choices = Array.from({length: 10}, (_, i) => i + 1).filter(n => n > 4 && n < 7);
  expect(numbers("ribbons")).toEqual([[5 - 3], [], [5 + 2, 5 - 1], choices]);
});

it("uses covered squares to check both strides and the comparison quiz", () => {
  const distance = (steps: number, stride: number) => steps * stride;
  expect(distance(5, 2)).toBeGreaterThan(8);
  expect(numbers("footprints")).toEqual([[distance(4, 1)], [6 / 2], [distance(3, 2) - distance(3, 1)], [8 / 2]]);
  expect(questions[topic][1]).toBe("המכחול ארוך בשתי משבצות");
  expect(questions[topic][0]).toContain("אחרי שש משבצות");
  expect(questions[topic][0]).toContain("אחרי ארבע משבצות");
  const lesson = resources.find(r => r.slug === topic)!;
  expect(lesson.example).toContain("הנקודה הכחולה");
  expect(lesson.pitfall).toContain("ארבע");
});

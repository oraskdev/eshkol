import { expect, it } from "vitest";
import { firstGradeTracks } from "../src/lib/learning/first-grade-play";
import { gradeSubjectPages } from "../src/lib/learning/grade-subjects";

it("offers three complete rounds of five different challenges and valid follow-up links", () => {
  const paths = gradeSubjectPages().map(page => page.path);
  expect(firstGradeTracks).toHaveLength(3);
  const prompts = new Set<string>();
  for (const track of firstGradeTracks) {
    expect(paths).toContain("/worksheets/grades/1/" + track.subject);
    expect(track.rounds).toHaveLength(5);
    for (const item of track.rounds) {
      prompts.add(item.prompt);
      expect(new Set(item.options).size).toBe(3);
      expect(item.options).toContain(item.answer);
      expect(item.hint.length).toBeGreaterThan(12);
      expect(item.why.length).toBeGreaterThan(12);
    }
  }
  expect(prompts.size).toBe(15);
});

it("matches the letter, sound and story clues in order", () => {
  const plain = (text: string) => text.replace(/[\u0591-\u05c7]/gu, "");
  expect(firstGradeTracks[0].rounds.map(item => plain(item.answer))).toEqual(["מים","בית","ש","ענן","פ"]);
  expect(firstGradeTracks[1].rounds.map(item => plain(item.answer))).toEqual(["מגדל","בלון","ספר","רון","קמה"]);
});

it("checks the ten-frame against each starting set and operation", () => {
  const counting = firstGradeTracks[2].rounds;
  expect(counting.map(item => item.dots)).toEqual([6, 4, 8, 7, 9]);
  expect(counting.map(item => Number(item.answer))).toEqual([6, 4+3, 8-3, 10-7, 10-(9-2)]);
});

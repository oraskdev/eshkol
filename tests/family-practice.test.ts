import { expect, it } from "vitest";
import { firstGradeTracks } from "../src/lib/learning/first-grade-play";
import { secondGradeTracks as second, thirdGradeTracks as third } from "../src/lib/learning/family-practice";
import { gradeSubjectPages } from "../src/lib/learning/grade-subjects";

it("keeps every game distinct with three choices, feedback and a grade-specific follow-up", () => {
  const paths = new Set(gradeSubjectPages().map(p => p.path));
  const prompts = new Set<string>();
  for (const [grade, tracks] of [firstGradeTracks, second, third].entries()) {
    expect(tracks).toHaveLength(3);
    for (const track of tracks) {
      expect(paths.has(`/worksheets/grades/${grade+1}/${track.subject}`)).toBe(true);
      expect(track.rounds).toHaveLength(5);
      for (const r of track.rounds) {
        expect(new Set(r.options).size).toBe(3);
        expect(r.options).toContain(r.answer);
        expect(r.hint.length).toBeGreaterThan(12);
        expect(r.why.length).toBeGreaterThan(20);
        prompts.add(r.prompt);
      }
    }
  }
  expect(prompts.size).toBe(45);
});

it("recomputes tens, units and story answers and checks reading clues", () => {
  expect(second[0].rounds.map(({diagram:d}) => d?.kind === "decimal" && d.tens*10 + d.ones)).toEqual([34,52,60,27,49]);
  expect(second[0].rounds.map(r => Number(r.answer))).toEqual([30+4,52-2,6*10,27+10,50-49]);
  expect(second[1].rounds.map(r => Number(r.answer))).toEqual([26+8,45-17,52-38,20-13,31-6+9]);
  expect(second[2].rounds.map(r => r.answer)).toEqual(["בספרייה","ארז","מפה","בשקט","?"]);
});

it("checks arrays before the operation, sharing problems and words in context", () => {
  expect(third[0].rounds.map(({diagram:d}) => d?.kind === "array" && [d.rows,d.columns])).toEqual([[3,4],[5,3],[2,5],[4,4],[4,5]]);
  expect(third[0].rounds.map(r => Number(r.answer))).toEqual([3*4,(5-1)*3,3*5,16/2,20/4]);
  expect(third[1].rounds.map(r => Number(r.answer))).toEqual([18/3,12/3,(24-4)/5,16/4-1,10/2]);
  expect(third[2].rounds.map(r => r.answer)).toEqual(["קטנטן","הביטה","קרוב","פתאום","הפסיק"]);
});

import { it, expect } from "vitest";
import middle from "../src/lib/learning/middle-practice.json";
import lessons from "../src/lib/learning/additional-lessons.json";
import { measurementPractice, practicePrompts, practiceHeadings, isMiddlePractice } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import reviews from "../content/completion/middle-practice-answers.json";

const checks = {
  "coordinate-reflection": ["ז׳–ט׳", [4*2, Math.abs(2*3-7), 0, (14+2)/2, [5,9].reverse()[0], 2*10-3, 2*9-(2*6-4), 2*(1+3+5), 2*(3+7), 12/2/2, 5*2+2, 2*8-3-11]],
  "percent-up-then-down": ["ז׳–ט׳", [100*120/100*80/100, 80*3/4*5/4, 500-500*9/10*9/10, 100*(200-160)/160, 75*4/5, 100*(3/2*2/3-1), 120*8*9-120*70, 40*3/4, 300*11/10-30, 200*12/10*8/10, 18*4, 100*(400-440*9/10)/400]],
  "pythagoras-ladder-wall": ["ח׳–ט׳", [Math.sqrt(5**2-3**2), Math.hypot(12,9), Math.sqrt(13**2-5**2)-5, Math.hypot(8,15)-15, Math.hypot(7,24)*2, Math.sqrt(30**2-24**2), Math.sqrt(10**2-(16/2)**2), 16-Math.hypot(9,12), Math.hypot(8-2,11-3), 2*7**2, Math.hypot(80,150), 20+21-Math.hypot(20,21)]],
  "similar-triangles-shadow-height": ["ח׳–ט׳", [2*12/3, 6*15/9, 6*10/4, 28*3, 32*5/20, 3*35/5, 150*6/100, 7*18/6, 3*20/4, 14*12/8-12, 6*2*4*2/2, 2*(5+10)/5]],
} as const;

for (const slug of Object.keys(checks) as (keyof typeof checks)[]) {
  it("checks grade, independently calculated quantities and full solution receipts for " + slug, () => {
    const [band, results] = checks[slug];
    expect(lessons.filter(l => l.slug === slug).map(l => l.band)).toEqual([band]);
    expect(measurementRevisions["/learn/"+slug]).toBe("2026-12-14");
    expect(practiceHeadings(slug, false).questions).not.toContain("במדידה");
    const tasks = measurementPractice(slug);
    expect(tasks).toEqual(middle[slug]);
    expect(isMiddlePractice(slug)).toBe(true);
    expect(practicePrompts(slug)).toEqual(middle[slug].map(({prompt,hint}) => ({prompt,hint})));
    expect(tasks.map(t => Number(t.answer.split(" ")[0]))).toEqual(results);
    expect(tasks.map(task => ({sha256: workedTaskDigest(task), answer: task.answer}))).toEqual(reviews[slug]);
  });
}

it("keeps all 48 middle prompts, hints and solution explanations distinct", () => {
  const tasks = Object.values(middle).flat();
  for (const key of ["prompt", "hint", "why"] as const) {
    expect(new Set(tasks.map(t => t[key].normalize("NFC"))).size).toBe(48);
    expect(tasks.every(t => t[key].length >= 20)).toBe(true);
  }
});

it("keeps solutions private for practice without hints and ignores unknown slugs", () => {
  const slug = "rectangle-fixed-perimeter";
  expect(practicePrompts(slug)).toStrictEqual(measurementPractice(slug).map(({prompt}) => ({prompt})));
  expect(practicePrompts("unknown")).toEqual([]);
});

import { it, expect } from "vitest";
import middle from "../src/lib/learning/middle-practice.json";
import lessons from "../src/lib/learning/additional-lessons.json";
import { measurementPractice, practicePrompts, practiceHeadings, isMiddlePractice } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import reviews from "../content/completion/middle-practice-answers.json";

import { isolateMath } from "../src/lib/learning/math-direction";

const checks = {
  "cooling-intervals": ["ז׳–ט׳", [(71-53)/(8-2), (84-68)/4-(68-56)/6, (48-32)*3/(60-48), (90-70)/10, 5-(-7), (47-32)/(60-52+7), 46-(9-4)*3, 56-3*(56-40)/8, 7-4, 3+(58-34)/4, 15/5-18/9, 55-(82-8*(82-70)/3)]],
  "polygon-interior-angle-sum": ["ז׳–ט׳", [5-2, 7*180-360, (1440+360)/180, 540-90-115-120-105, 180-360/8, 360/(180-156), 540-360, (720-4*110)/2, 6*180-720, 180*(2*3+1), 360-2*120-90, 12-3]],
  "linear-equation-with-brackets": ["ז׳–ט׳", [27/3-2, 28/4+3, (17-10)/(2-1), (30-10)/2-4, 2*4/(3-2), (3+10-3)/(5-3), (42/2-5)/2, (36-1)/(3+2), 6-(24/3-4), 11*2-6, 45/(2*3-1), (4*3+2)/(4-3)]],
  "inverse-proportion-pumps-hours": ["ז׳–ט׳", [2*6/3, 5*8/4, 36/4-36/6, 45*4/3, 12*10/15, 18*4/12, Math.ceil(3*10/7), (6*8-2*6)/4, 50-12*50/15, 8*9/6-9, 4*45*2/6, 3*2.5*60/5]],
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

it("keeps all 96 middle prompts, hints and solution explanations distinct", () => {
  const tasks = Object.values(middle).flat();
  for (const key of ["prompt", "hint", "why"] as const) {
    expect(new Set(tasks.map(t => t[key].normalize("NFC"))).size).toBe(96);
    expect(tasks.every(t => t[key].length >= 20)).toBe(true);
  }
});

it("keeps solutions private for practice without hints and ignores unknown slugs", () => {
  const slug = "rectangle-fixed-perimeter";
  expect(practicePrompts(slug)).toStrictEqual(measurementPractice(slug).map(({prompt}) => ({prompt})));
  expect(practicePrompts("unknown")).toEqual([]);
});

it("isolates entire bracket equations in the shared RTL print and web formatter", () => {
  const examples = [
    "4(x − 3) = 28", "2(x + 5) = x + 17", "30 − 2(x + 4) = 10", "5(x − 2) + 3 = 3(x + 1)",
    "3(12 − x) = 2x + 1", "3(x + 4) = 24", "2(3x + 1) − (x + 2) = 45",
  ];
  const prompts = middle["linear-equation-with-brackets"].filter(t => t.prompt.includes("="));
  expect(prompts).toHaveLength(examples.length);
  prompts.forEach(({prompt}, i) => {
    const equation = examples[i];
    expect(isolateMath(prompt)).toContain("\u2066" + equation + "\u2069");
  });
});

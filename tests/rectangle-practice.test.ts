import { it, expect } from "vitest";

import lessons from "../src/lib/learning/additional-lessons.json";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";

import area from "../content/completion/grade-three-area-answers.json";
import perimeter from "../content/completion/grade-three-perimeter-answers.json";

const reviews = { ...area, ...perimeter };
const checks = {
  "grade-three-mosaic-area": ["ג", [3*5,4*6-2,21/3,4**2,6+4-1,2*3,2*9-3*6,2*8+3*4,7*3,(5-2)**2,30-4*7,6*6-2*3]],
  "grade-three-ribbon-perimeter": ["ג", [2*(7+4),4*9,5+6+8,2*(12+8)-3,2*2*(6+4),5*3,2*10,2*(8+3)-4*5,50-2*(10+6),2*4*4-2*4,2*4*6,8+2+3+4+5+6]],
  "grade-three-missing-side": ["ג", [18-5-7,32/4,26/2-9,44/2-7,30-4-6-5-8,(20-6)/2,40/4-3,4*6/2-8,34-10-7-10,42-5*8,12-(30/2-9),(36/2-4)/2]],
} as const;

for (const slug of Object.keys(checks) as (keyof typeof checks)[]) {
  it("verifies the additional geometry tasks and keeps earlier answers for " + slug, () => {
    const [band, expected] = checks[slug];
    expect(lessons.find(row => row.slug === slug)?.band).toBe(band);
    const published = "2026-12-15";
    const revised = measurementRevisions["/learn/"+slug];
    expect(revised && revised >= published, slug).toBe(true);
    const all = measurementPractice(slug);
    expect(new Set(all.map(t => t.prompt)).size).toBe(24);
    expect(all.map(t => ({sha256: workedTaskDigest(t), answer: t.answer}))).toEqual(reviews[slug]);
    const tasks = all.slice(12);
    expect(tasks.map(t => Number(t.answer.split(" ")[0]))).toEqual(expected);
    expect(tasks.every(t => "hint" in t && typeof t.hint === "string" && t.hint.length >= 20 && t.why.length >= 30)).toBe(true);
  });
}

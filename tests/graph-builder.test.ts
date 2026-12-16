import { it, expect } from "vitest";

import lessons from "../src/lib/learning/additional-lessons.json";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";

import reviews from "../content/completion/grade-three-graph-answers.json";

const checks = {
  "grade-three-picture-graph-key": ["ג", [(3+2)*5,20/4-3,(7-4)*2,(15+9)/3,24/6*3,(5+4)*2-2,6*5-4*5+1,(36-4*3-5*3)/3,8-8*2/4,(7-5)*4,2*3*3,14/2]],
  "grade-three-scaled-bar-comparison": ["ג", [6+2*3,(7-4)*5,24/6*4,(30-18)/6,(3+5-6)*2,(40-25)/5,(5+5-2)*4,(28-16)/2,4*5-6*3,3+8/4,30+30-5,18/6]],
} as const;

for (const slug of Object.keys(checks) as (keyof typeof checks)[]) {
  it("verifies the additional graph tasks and keeps earlier answers for " + slug, () => {
    const [band, expected] = checks[slug];
    expect(lessons.find(row => row.slug === slug)?.band).toBe(band);
    expect(measurementRevisions["/learn/"+slug]).toBe("2026-12-16");
    const all = measurementPractice(slug);
    expect(new Set(all.map(t => t.prompt)).size).toBe(24);
    expect(all.map(t => ({sha256: workedTaskDigest(t), answer: t.answer}))).toEqual(reviews[slug]);
    const tasks = all.slice(12);
    expect(tasks.map(t => Number(t.answer.split(" ")[0]))).toEqual(expected);
    expect(tasks.every(t => "hint" in t && typeof t.hint === "string" && t.hint.length >= 20 && t.why.length >= 30)).toBe(true);
  });
}

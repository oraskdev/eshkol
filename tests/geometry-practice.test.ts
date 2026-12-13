import { expect, it } from "vitest";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import checks from "../content/completion/geometry-practice-answers.json";
import sources from "../src/lib/learning/teaching-sources.json";
import lessons from "../src/lib/learning/additional-lessons.json";

const range = (n: number) => Array.from({length: n}, (_, i) => i + 1);
const rectangles = (perimeter: number) => range(perimeter).flatMap(w =>
  range(w).filter(h => 2*(w+h) === perimeter).map(h => ({w,h,area:w*h})));
const max = (areas: {area:number}[]) => Math.max(...areas.map(r => r.area));
const points = (w:number,h:number) => range(w).flatMap(x=>range(h).map(y=>({x,y})));
function frame(w:number,h:number,b:number) {
  return points(w,h).filter(({x,y}) => x<=b || x>w-b || y<=b || y>h-b).length;
}
const remaining = (w:number,h:number,a:number,b:number) => points(w,h).filter(({x,y})=> x>a || y>b).length;
const fence = rectangles(22);
const answers = {
  "rectangle-fixed-perimeter": [
    rectangles(18).find(r=>r.h===3)!.w, rectangles(32).find(r=>r.w===11)!.area,
    points(5,9).length-points(3,11).length, fence.find(r=>r.w-r.h===1)!.h,
    fence.find(r=>r.area===24)!.w,rectangles(16).length,max(rectangles(30)),
    rectangles(36).find(r=>r.area===65)!.h, max(rectangles(26).filter(r=>r.h<=4)),
    points(11,5).length-points(12,4).length,
    rectangles(40).filter(r=>r.w%2===0 && r.h%2===0 && r.area>=90).length,
    max(rectangles(48))-2*max(rectangles(24)),
  ],
  "picture-frame-area-subtract": [
    range(17).filter(x=>x>3 && x<=14).length,frame(12,10,2),points(9+4,7+4).length,
    range(8).find(b=>frame(18,18,b)===18*18-100),
    range(15).find(w=>remaining(15,12,w,8)===100),
    frame(14,10,2)-2*points(14,2).length,
    points(20,12).filter(({x,y}) => y>7 || (x>5 && x<=15)).length,
    frame(16,16,3)-frame(16,16,1),2*range(18).slice(2,-2).length+2*range(12).slice(2,-2).length,
    2*(16+12)*2-frame(16,12,2),
    remaining(24,16,12,8)+remaining(12,8,8,4),
    Math.max(...range(6).filter(b=>280-frame(20,14,b)>=120)),
  ],
};

it("checks dimensions, areas and exact solution text for 24 geometry problems", () => {
  const prompts = new Set<string>();
  for (const slug of Object.keys(answers) as (keyof typeof answers)[]) {
    const tasks=measurementPractice(slug);
    expect(tasks.map(t=>t.answer)).toEqual(answers[slug].map(String));
    expect(checks[slug]).toEqual(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)})));
    expect(lessons.find(r=>r.slug===slug)).toMatchObject({band:"ד׳–ו׳",subject:"גאומטריה"});
    expect(sources.find(s=>s.lesson===slug)?.url).toBe("https://curriculum.gov.bc.ca/curriculum/mathematics/5/core");
    for(const task of tasks) {
      prompts.add(task.prompt);
      expect(task.why.length).toBeGreaterThan(35);
    }
  }
  expect(prompts.size).toBe(24);
});

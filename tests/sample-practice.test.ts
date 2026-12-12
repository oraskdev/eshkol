import { expect, it } from "vitest";
import lessons from "../src/lib/learning/additional-lessons.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import tasks from "../src/lib/learning/sample-practice.json";
import checks from "../content/completion/sample-practice-answers.json";
import { createHash } from "node:crypto";

const estimate = (found:number, sample:number, total:number) => found * total / sample;
const integers = Array.from({length: 801}, (_,i)=>i);
const spread = (...values:number[]) => Math.max(...values.flatMap(a=>values.map(b=>Math.abs(a-b))));

it("checks projections, complements, inverse problems and rounding", () => {
  const k = "sample-count-projection";
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    estimate(7,20,240),600-estimate(6,40,600),estimate(3,25,300-25),
    integers.find(x=>estimate(x,50,800)===128),
    integers.find(x=>estimate(12,30,x)===180),
    integers.find(x=>estimate(5,x,420)===70),
    estimate(9,35,350)+estimate(4,35,350),estimate(8,24,480)-estimate(5,24,480),
    Math.abs(104-estimate(11,30,270)),estimate(7,20,180)-estimate(5,20,180),
    Math.round(estimate(7,40,500)),integers.find(x=>estimate(x,32,640)>=150),
  ]);
  expect(Number(quizzes[k][1])).toBe(estimate(4,25,500));
  expect(estimate(9,30,360-30)).toBe(99);
  expect(estimate(6,20,200)).toBe(60);
});

it("checks ranges by all pairwise distances and enumerates feasible counts", () => {
  const k = "repeated-sample-range";
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    spread(95,80,110,90), spread(18,18,18,18),spread(...[2,5,3].map(n=>estimate(n,15,300))),
    spread(32,48,40,44)-spread(32,48,40),spread(25,55,16)-spread(25,55),
    spread(60,84,72),integers.find(x=>x<136 && spread(136,x)===28),
    integers.find(x=>x>65 && spread(50,65,x)===23),
    spread(42,58,47),120-(90+105+120)/3,spread(15,24,33)-spread(18,24,30),
    integers.filter(x=>x<=25 && spread(...[8,10,x].map(n=>estimate(n,25,400)))<=64).at(-1),
  ]);
  expect(Number(quizzes[k][1])).toBe(spread(...[3,6,4].map(n=>estimate(n,10,120))));
  expect(spread(30,50,70)/spread(45,50,55)).toBe(4);
});

it("credits only the reviewed middle school problems and explanations", () => {
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(24);
  for (const slug of Object.keys(tasks) as (keyof typeof tasks)[]) {
    expect(lessons.filter(l=>l.slug===slug)).toMatchObject([{subject:"מתמטיקה",band:"ז׳–ט׳"}]);
    expect(checks[slug]).toEqual(tasks[slug].map(({prompt,answer,why})=>({
      answer,sha256:createHash("sha256").update(JSON.stringify([prompt,answer,why])).digest("hex"),
    })));
  }
});

import { expect, it } from "vitest";
import lessons from "../src/lib/learning/additional-lessons.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import tasks from "../src/lib/learning/spread-practice.json";
import checks from "../content/completion/spread-practice-answers.json";
import { createHash } from "node:crypto";

const mean = (xs: number[]) => xs.reduce((sum,x)=>sum+x,0)/xs.length;
const mad = (...xs: number[]) => mean(xs.map(x=>Math.abs(x-mean(xs))));
const gap = (a:number,b:number,d:number) => Math.abs(a-b)/d;
function compare(a:number[], b:number[]) {
  expect(mad(...a)).toBeGreaterThan(0);
  expect(mad(...a)).toBe(mad(...b));
  return gap(mean(a),mean(b),mad(...a));
}
const integers=Array.from({length:101},(_,n)=>n);

it("checks absolute distances with repeats, transformations, signed values and inverse tasks", ()=>{
  const k="mean-absolute-distance";
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    mad(2,6,10,14),mad(4,9,9,9,14),mad(12,12,12),mad(-6,-2,2,6),
    integers.find(d=>6*d===42),integers.find(sum=>sum/8===3),
    mad(...[20,22,26,28].map(x=>x+5)),mad(...[3,3,7,7].map(x=>x*3)),
    mad(...[8,9,10,11].map(x=>x*60)),mad(1,5,7,11)-mad(4,6,6,8),
    mad(6,8,12,14,10,10),integers.find(x=>x<17 && mad(x,x,34-x,34-x)===5)
  ]);
  expect(Number(quizzes[k][1])).toBe(mad(3,5,7,9));
  expect(mad(5,8,10,12,15)).toBe(2.8);
  expect(mad(5,8,10,12,15,10)*60).toBe(140);
});

it("computes differences in units of common spread and checks shared values separately", ()=>{
  const k="compare-means-by-spread";
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    gap(18,30,4),gap(54,42,6),gap(19,19,2),
    integers.find(x=>gap(0,x,7)===5),integers.find(x=>gap(65,89,x)===4),
    integers.find(x=>x>22 && gap(22,x,3)===6),gap(3*60,240,15),
    compare([2,2,6,6],[8,8,12,12]),compare([0,4,4,8],[2,6,6,10]),
    gap(12,0,2)-gap(15,0,5),gap(10*3,18*3,2*3),
    new Set([6,6,10,10].filter(x=>[10,10,14,14].includes(x))).size,
  ]);
  expect(Number(quizzes[k][1])).toBe(gap(21,30,3));
  expect(compare([8,8,12,12],[12,12,16,16])).toBe(2);
  expect(gap(0,4,1)/gap(0,4,2)).toBe(2);
});

it("binds 24 distinct middle school statistics exercises to the reviewed wording", ()=>{
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(24);
  for (const slug of Object.keys(tasks) as (keyof typeof tasks)[]) {
    expect(lessons.filter(l=>l.slug===slug)).toMatchObject([{subject:"סטטיסטיקה",band:"ז׳–ט׳"}]);
    expect(checks[slug]).toEqual(tasks[slug].map(({prompt,answer,why})=>({
      answer,sha256:createHash("sha256").update(JSON.stringify([prompt,answer,why])).digest("hex"),
    })));
  }
});

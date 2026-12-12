import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/union-practice-answers.json";
import quizzes from "../src/lib/learning/additional-questions.json";

const left = "set-union-unique-visitors", right = "set-union-probability";
const seq = (n: number) => Array.from({length:n}, (_,i)=>i+1);
const union = (a: number, b: number, common: number) =>
  new Set([...seq(a), ...seq(b).map(x=>x + a - common)]).size;
const overlaps = (a:number,b:number) => [0,...seq(Math.min(a,b))].map(n=>union(a,b,n));
const percent = (n:number, test:(x:number)=>boolean) => seq(n).filter(test).length * 100 / n;
it("counts unique attendees by constructing rosters, including extrema and inverse questions",()=>{
  expect(measurementPractice(left).map(t=>Number(t.answer))).toEqual([
    union(16,11,4), overlaps(20,15).indexOf(29),48-31,28-9,7+6+2*5,
    Math.min(...overlaps(13,21)), Math.max(...overlaps(12,17).slice(5)),
    overlaps(24,22).findIndex(n=>n<=40),36-union(18,17,7),68-overlaps(45,38).indexOf(68),
    union(30,24,24/4), seq(25).find(n=>n>=10&&union(n,2*n,10)===50),
  ]);
  expect(quizzes[left][1]).toBe(String(union(23,17,8)));
});
it("enumerates equally likely outcomes and possible intersections",()=>{
  expect(measurementPractice(right).map(t=>Number(t.answer))).toEqual([
    percent(10,x=>x%2===0||x>8),percent(20,x=>x>union(8,7,3)),overlaps(55,30).indexOf(70),
    64-22,union(32,47,14)-14,Math.max(...overlaps(25,15)),Math.min(...overlaps(48,62)),
    percent(100,x=>x<=20||x%10<3),percent(20,x=>x%3===0||x%5===0),100-12-23,
    overlaps(81,57).findIndex(n=>n<=100),overlaps(34,38).indexOf(80*3/4),
  ]);
  expect(quizzes[right][1]).toBe(String(union(40,35,15)));
});
it("binds each reviewed answer to its full prompt and reasoning",()=>{
  const prompts=new Set<string>();
  for(const slug of [left,right] as const){
    const tasks=measurementPractice(slug);
    expect(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)}))).toEqual(reviews[slug]);
    for(const t of tasks) prompts.add(t.prompt);
  }
  expect(prompts.size).toBe(24);
});

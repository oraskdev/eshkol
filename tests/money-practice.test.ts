import { expect, it } from "vitest";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import checks from "../content/completion/money-practice-answers.json";
import { findTeachingSource } from "../src/lib/learning/teaching-source";

function weeks(goal: number, deposit: number, start=0, skip=0) {
  let balance=start;
  for(let week=1;week<=100;week++) {
    if(week!==skip) balance+=deposit;
    if(balance>=goal) return week;
  }
  throw new Error("Goal not reached");
}
const choices=[11,18,23];
const baskets=choices.reduce((sums,n)=>[...sums,...sums.map(s=>s+n)],[0]);
const answers={
  "pocket-money-savings-goal":[
    16+4*7,95-23,weeks(84,14),weeks(60,9,5),65/5,6*(28/4),
    Math.ceil((90-24)/8),weeks(55,12,0,3),weeks(80,10)-weeks(68,10),8+10+12+14,
    Array.from({length:20},(_,i)=>i).find(i=>30+5*i===11*i),(50+6-20)/3,
  ],
  "needs-versus-wants":[
    8+17,60-34-10,18*3+25-75,94-68,Math.floor((40-2*9)/6),3*(9+15)-3*9,
    50-36*3/4,22+15+19+8,Math.max(...baskets.filter(n=>n<=32)),(48+20)/4,54-30*6/5,Math.floor((100-46-15)/2),
  ],
};
it("matches 24 distinct household decisions to the calculated answers, explanations and source",()=>{
  const prompts=new Set<string>();
  for(const slug of Object.keys(answers) as (keyof typeof answers)[]) {
    const tasks=measurementPractice(slug);
    expect(tasks.map(t=>t.answer)).toEqual(answers[slug].map(String));
    expect(checks[slug]).toEqual(tasks.map(t=>({answer:t.answer,sha256:workedTaskDigest(t)})));
    expect(findTeachingSource(slug)?.url).toMatch(/^https:\/\/curriculum\.gov\.bc\.ca\/curriculum\/mathematics\/[56]\/core$/);
    for(const task of tasks) {
      prompts.add(task.prompt);
      expect(task.why.length).toBeGreaterThan(35);
    }
  }
  expect(prompts.size).toBe(24);
});

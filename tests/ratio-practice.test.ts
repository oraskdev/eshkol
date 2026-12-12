import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/ratio-practice-answers.json";
import quizzes from "../src/lib/learning/additional-questions.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const positive = (n:number) => Array.from({ length:n }, (_,i)=>i+1);
const groups = (x:number,y:number) => Math.max(...positive(x).filter(i=>x%i===0 && y%i===0));
const pair = (x:number,y:number) => (x/groups(x,y))+" ל־"+(y/groups(x,y));

it("checks the recipes with integer enumeration, proportions and a remainder trace",()=>{
  const steps = [];
  for (let x=252,y=105; y; [x,y]=[y,x%y]) steps.push(x%y);
  expect(steps).toEqual([42,21,0]);
  const servings = positive(38).filter(n=>4*n<=38 && 9*n<=80);
  const tickets = positive(100).find(n=>7*n-4*n===27)!;
  expect(answers("reduced-ratio")).toEqual([
    42/groups(42,56)+" כחולות ו־"+56/groups(42,56)+" לבנות",
    120/groups(45,75)+" חרוזים",
    56*15/8+" כפיות לבן",
    96*7/12+" מטרים",
    pair(16+4,24+4),
    (12*2-21)+" כוסות מים",
    39*5===3*(64+1) ? "חסרה כף אחת" : "",
    steps.length+" פעולות",
    tickets*11+" כרטיסים",
    (80-9*Math.max(...servings))+" עטים",
    positive(100).find(n=>n>80 && (n*6)%16===0)+" סנטימטרים",
    pair(6+10,9+5),
  ]);
  expect(quizzes["reduced-ratio"][1]).toBe(String(9/groups(9,6)));
});

it("checks scaled sizes, centered offsets, area, aspect constraints and inverse scaling",()=>{
  const width = Math.max(...positive(150).filter(n=>n*4%7===0 && n*4<=7*83));
  const px = (n:number) => n+" פיקסלים";
  expect(answers("aspect-fit")).toEqual([
    px(480*320/640),px((200-240*2/3)/2),px((400*150/300-150)/2),
    "פי "+Math.max(180/120,240/200),px(1280*9/16),
    (240*180-180**2)+" פיקסלים רבועים",px(150*160*3/(100*4)),
    px(100-160*250/500),100*(320*180/4)/(200*90)+" אחוזים",
    px((620-2*10)/3*3/5),"שורה "+(120-240*80/200)/2,px(width),
  ]);
  expect(quizzes["aspect-fit"][1]).toBe(String((80-80*50/100)/2));
});

it("binds each distinct prompt, explanation and answer to the reviewed print text",()=>{
  const prompts = new Set<string>();
  for (const [slug,review] of Object.entries(reviews)) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(12);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(24);
});

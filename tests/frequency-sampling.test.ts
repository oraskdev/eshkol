import { expect, it } from "vitest";
import lessons from "../src/lib/learning/additional-lessons.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import tasks from "../src/lib/learning/frequency-practice.json";
import checks from "../content/completion/frequency-practice-answers.json";
import { createHash } from "node:crypto";

const mean = (xs: number[]) => xs.reduce((sum,x)=>sum+x,0)/xs.length;
const expand = (...pairs: [number, number][]) => pairs.flatMap(([x,n])=>Array<number>(n).fill(x));
const round = (n:number) => Number(n.toFixed(2));
const counts = Array.from({length:121},(_,i)=>i);
function median(xs:number[]) {
  const ordered = [...xs].sort((a,b)=>a-b);
  return mean([ordered[Math.floor((xs.length-1)/2)],ordered[Math.floor(xs.length/2)]]);
}

it("reconstructs observation lists and solves missing values and frequencies", ()=>{
  const k = "mean-from-frequency-table";
  const scores = expand([60,2],[70,3],[90,5]);
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    mean([2,2,2,7,7]),mean([0,0,0,0,3,3,5,5]),mean(expand([3,4],[1,6])),
    mean([5,5,10,10,10,2]),round(mean([4,4,4,4,12,12,12])),
    counts.find(x=>mean([4,4,6,6,6,x])===6),
    counts.find(n=>mean(expand([10,2],[16,n]))===14),
    mean(expand([6,10],[9,20])),mean(scores)-mean([...scores.slice(0,-1),70]),
    mean([-3,-3,2,2,2,6]),(12*5-4*2)/(12-4),mean([20,20,20,60/2,60/2])
  ]);
  expect(Number(quizzes[k][1])).toBe(mean(expand([6,2],[7,5],[8,8],[9,4],[10,1])));
});

it("finds middle positions after insertions, deletions, pooling and outlier changes", ()=>{
  const k = "median-from-frequency-table";
  const times = [2,4,4,4,10,10];
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    median(expand([1,3],[2,4],[5,2])),median(expand([4,2],[8,3],[12,5])),
    median([2,7,7,7,7,7,7,20]),median([0,0,0,0,0,1,1,3,3]),
    median(expand([3,4],[5,8-4],[9,15-8])),median(expand([6,4],[10,4],[14,1])),
    median([2,2,2,8,8,8]),median([-4,-4,6,6]),
    median([1,1,1,1,3,3,99])-median([1,1,1,1,3,3,9]),
    round(mean(times)-median(times)),counts.find(n=>median(expand([3,5],[7,3+n]))===7),
    median([2,2,2,2,6,6,6,8,8,8,8])
  ]);
  expect(Number(quizzes[k][1])).toBe(median(expand([0,3],[1,5],[2,4],[3,8],[4,4])));
});

it("checks inclusion, complements, resets and unordered samples", ()=>{
  const k = "simple-random-sample-lottery";
  const pairs = (labels:string) => [...labels].flatMap((x,i)=>[...labels.slice(i+1)].map(y=>x+y));
  const four = pairs("abcd");
  expect(four).toEqual(["ab","ac","ad","bc","bd","cd"]);
  for (const id of "abcd") {
    expect(four.filter(pair=>pair.includes(id))).toHaveLength(3);
    expect(["ab","cd"].filter(pair=>pair.includes(id))).toHaveLength(1);
  }
  const population=counts.find(n=>12*100===30*n)!;
  expect(tasks[k].map(t=>Number(t.answer))).toEqual([
    1500/60,(90-18)*100/90,counts.find(n=>100*n===35*120),
    counts.find(n=>14*100===20*n),(20-12)*100/80,
    four.length,pairs("abcde").filter(pair=>pair.includes("b")).length,
    four.filter(pair=>pair!=="ab"&&pair!=="cd").length,
    100/(11-1),5*100/50,0,12*100/(population+10)
  ]);
  expect(quizzes[k][1]).toBe("1/"+(480/40));
});

it("binds 36 distinct middle school statistics exercises to the reviewed wording", ()=>{
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(36);
  for (const slug of Object.keys(tasks) as (keyof typeof tasks)[]) {
    expect(lessons.filter(l=>l.slug===slug)).toMatchObject([{subject:"סטטיסטיקה",band:"ז׳–ט׳"}]);
    expect(checks[slug]).toEqual(tasks[slug].map(({prompt,answer,why})=>({
      answer,sha256:createHash("sha256").update(JSON.stringify([prompt,answer,why])).digest("hex"),
    })));
  }
});

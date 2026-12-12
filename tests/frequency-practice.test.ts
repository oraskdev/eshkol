import { expect, it } from "vitest";
import tasks from "../src/lib/learning/two-way-practice.json";
import quizzes from "../src/lib/learning/additional-questions.json";

// Enumerate the integer cell sizes satisfying the cross-product identity.
function onlySolution(limit: number, constraint: (n: number) => boolean) {
  const solutions = Array.from({length:limit+1}, (_,i) => i).filter(constraint);
  expect(solutions).toHaveLength(1);
  return solutions[0];
}
const joint = (n:number, a:number, b:number) =>
  onlySolution(Math.min(a,b), k => k >= a+b-n && k*n === a*b);
const percent = (n:number,d:number) => 100*n/d;

it("reconstructs the requested populations and margins", () => {
  const key = "two-way-table-denominator";
  const expected = [
    percent(12,16), percent(6,18+6), 32-8, percent(21-9,50-20),
    36-(15+14-5), percent(25*40/100,20), percent(6,60),
    24*(1-.75)+16-10, onlySolution(50,k => 60*k===18*100),
    percent(42-12,90-30), percent(15,30)-percent(5,20),
    onlySolution(30,k => 25*(k+6)===600),
  ];
  expect(tasks[key].map(t=>Number(t.answer))).toEqual(expected);
  expect(Number(quizzes[key][1])).toBe(percent(10,25));
});

it("checks independence, including a nonintegral expected count", () => {
  const key = "table-event-independence";
  const even = [2,4,6,8,10,12];
  const multiple = even.filter(n=>n%3===0).length;
  const expected = [
    joint(60,15,24), 9-joint(30,12,15), multiple / 2,
    percent(4,16), percent(50,100)-percent(12,30),
    onlySolution(72,b=>18*b===72*5), onlySolution(40,n=>3*n===12*10),
    percent(8,20)-percent(0,5), joint(36,12,36-15),
    joint(80,80-20,80-24), 9-joint(50,20,15), (10*9)%24,
  ];
  expect(tasks[key].map(t=>Number(t.answer))).toEqual(expected);
  expect(Number(quizzes[key][1])).toBe(joint(80,20,32));
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(24);
});

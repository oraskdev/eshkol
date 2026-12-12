import { expect, it } from "vitest";
import lessons from "../src/lib/learning/additional-lessons.json";
import quizzes from "../src/lib/learning/additional-questions.json";
import tasks from "../src/lib/learning/percent-lab-practice.json";

const rate = (n:number, base:number) => 100*n/base;
const error = (estimate:number, reference:number) => rate(Math.abs(estimate-reference), reference);

// Count minutes only once, clipping every interruption to the observation window.
function available(minutes:number, ...interruptions:[number,number][]) {
  const ticks = Array.from({length:minutes}, (_,i)=>i);
  return rate(ticks.filter(t=>!interruptions.some(([start,end])=>start<=t && t<end)).length, minutes);
}

it("checks errors against the reference, including inverse and tolerance tasks", () => {
  const key = "percent-error-reference";
  const candidates = Array.from({length:700},(_,i)=>i+1);
  const readings = candidates.filter(n=>error(n,600)===4);
  expect(readings).toEqual([576,624]);
  expect(tasks[key].map(t=>Number(t.answer))).toEqual([
    error(190,200), error(515,500), error(270,300), error(126,2*60),
    Math.max(...candidates.filter(n=>error(n,80)<=5)),
    candidates.find(n=>n<150 && error(n,150)===12),
    candidates.find(n=>n<44 && error(44,n)===10),
    candidates.find(n=>error(n+9,n)===15),
    error(108,120)-error(126,120), readings[1]-readings[0], error(55,25),
    rate((400-380)-(400-392),400-380),
  ]);
  expect(Number(quizzes[key][1])).toBe(error(235,250));
});

it("checks disjoint, overlapping and partial windows and distinguishes samples", () => {
  const key = "uptime-percent";
  const minutes = Array.from({length:201},(_,i)=>i);
  expect(tasks[key].map(t=>Number(t.answer))).toEqual([
    available(100,[0,7]), available(50,[1,5],[20,26]),
    minutes.find(n=>available(180,[0,n])===95),
    minutes.find(n=>rate(72,n)===90), available(300,[0,60]),
    Math.max(...minutes.filter(n=>available(200,[0,5+n])>=96)),
    available(60,[10,19],[16,22]), available(60,[-10,6]),
    available(100,[15,20],[95,100]), available(24*60,[0,72]), rate(6,8),
    minutes.find(n=>available(60+n,[0,12])===90),
  ]);
  expect(Number(quizzes[key][1])).toBe(available(240,[0,30]));
  expect(available(20,[0,3])).toBe(85);
});

it("has 24 distinct tasks in two middle school math lessons", () => {
  expect(new Set(Object.values(tasks).flat().map(t=>t.prompt)).size).toBe(24);
  for (const slug of Object.keys(tasks)) {
    expect(lessons.filter(l=>l.slug===slug)).toMatchObject([{subject:"מתמטיקה",band:"ז׳–ט׳"}]);
  }
});

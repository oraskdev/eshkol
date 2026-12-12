import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/group-statistics-practice-answers.json";
import quizzes from "../src/lib/learning/additional-questions.json";

const sum = (xs: number[]) => xs.reduce((a,b) => a + b, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;
const copies = (n: number, x: number) => Array<number>(n).fill(x);
const range = Array.from({length: 500}, (_,i) => i);
const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const increases = (xs: number[]) => xs.map((x,i) => x - (xs[i-1] ?? 0));

it("checks combined means by expanding observations and enumerating unknowns", () => {
  const runners = copies(7,18);
  const shrubs = [...copies(3,8), ...copies(7,18)];
  const scores = range.filter(n => Math.round(n/4) === 80);
  expect(scores).toEqual([318,319,320,321]);
  expect(answers("population-merge")).toEqual([
    sum(runners)+" דקות",
    range.find(n=>mean([11,13,17,n])===14)+" דקות",
    mean(shrubs)+" סנטימטרים",
    ((8*12-9-15)/6)+" ספרים",
    range.find(n=>mean([...copies(5,16),n])===19)+" נקודות",
    ((4*23-27+19)/4)+" מעלות",
    range.find(n=>mean([...copies(12,17),...copies(18,n)])===14)+" ספרים",
    range.find(n=>mean([...copies(6,8),...copies(n,14)])===12)+" משתתפים",
    mean([...copies(2,2),...copies(3,5),...copies(5,8)])+" קילומטרים",
    (mean([40,70])-mean([...copies(9,40),70]))+" יחידות",
    (600+(660-600)*10/3)+" גרם",
    scores.length+" סכומים",
  ]);
  expect(quizzes["population-merge"][1]).toBe(String(mean([10,10,20,20,20])));
});

it("rebuilds each interval and checks first crossings, ties, invalid drops and nonzero baselines",()=>{
  const delta = increases([5,9,16,20]);
  const first = (xs:number[],n:number) => xs.findIndex(v=>v>=n)+1;
  expect(answers("cumulative-bands")).toEqual([
    increases([13,21])[1]+" עבודות",
    increases([7,7,19])[1]+" כניסות",
    "בשעה "+(delta.indexOf(Math.max(...delta))+1),
    "בסבב "+first([4,10,10,18],10),
    sum(increases([2,6,11,15,23]).slice(2,4))+" הזמנות",
    sum([8,5,9])+" קולות",
    "בקריאה "+(increases([3,12,9,17]).findIndex(n=>n<0)+1),
    (increases([8,15,25,40])[2]*100/40)+" אחוזים",
    "בשעה "+first([5,15,19,31],Math.ceil(31/2)),
    "בשעה "+first([6,14,25,30],30*.75),
    mean(increases([120,132,145,151,164]).slice(1))+" יחידות",
    range.find(n=>n-6===17-n+3)+" פריטים",
  ]);
  expect(quizzes["cumulative-bands"][1]).toBe(String(increases([5,8,14])[2]));
});

it("matches 24 distinct problems, worked explanations and answers to their individual review",()=>{
  const prompts = new Set<string>();
  for (const [slug,review] of Object.entries(reviews)) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(12);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(24);
});

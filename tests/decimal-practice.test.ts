import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/decimal-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const decimal = (hundredths: number) => (hundredths/100).toFixed(2);

it("checks comparisons in hundredths, including distance, volume and digit constraints", () => {
  const choices = [26,29,62,69,92,96].sort((a,b)=>Math.abs(a-50)-Math.abs(b-50));
  expect(answers("decimal-comparison").slice(0,12)).toEqual([
    "בלוח הראשון ב־"+(6*10-57)+" משבצות", Math.abs(4*10-40)+" צעדים",
    10-9===1 ? "השני בסנטימטר אחד" : "", "הרוכב הראשון ב־"+(103-98)+" מאיות קילומטר",
    decimal(Math.min(980,975,990))+" שניות", String((69+71)/200), decimal(5*10),
    (82-80)/2===1 ? "מאית ליטר אחת" : "", decimal(37-1), decimal((92+100)/2),
    "בגדול ב־"+(2*50-80)+" מאיות ליטר",decimal(choices[0]),
  ]);
});

it("checks regrouping, cross-unit changes and missing measurements in whole hundredths", () => {
  expect(answers("decimal-place-workshop").slice(0,12)).toEqual([
    (460-406)+" אגורות", decimal(300+40+12)+" מילימטרים", decimal(205-8)+" מטרים",
    (73-50)+" מאיות", decimal(49+7)+" קילוגרם", "פי "+500/5, String(4*10/100)+" ליטר",
    decimal(360/10)+" מטר", decimal(1000-275-135)+" שקלים", decimal((120-16)/2)+" קילוגרם",
    decimal(85+2*(106-85)/3), (4*28-105)+" מאיות ליטר",
  ]);
});

it("matches the reviewed question, answer and reasoning for every distinct prompt", () => {
  const prompts = new Set<string>();
  for (const [slug, review] of Object.entries(reviews)) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(48);
});

it("rechecks limits, ordering, ties and intervals using whole hundredths", () => {
  const digits = [2,5,7];
  const distinct = digits.flatMap(t => digits.filter(u => t !== u).map(u => 10*t + u));
  const closest = [35,42,60].sort((a,b) => Math.abs(50-a) - Math.abs(50-b))[0];
  const range = Array.from({length:110}, (_,i) => i).filter(i => i > 96 && i < 102);
  const times = [2460,2459,2465];
  expect(answers("decimal-comparison").slice(12)).toEqual([
    (130-127)+" סנטימטרים",
    (Math.max(...times)-Math.min(...times))+" מאיות שנייה",
    [805,850,851,849].filter(n=>n<=850).length+" חבילות",
    decimal(4*10+4*2),
    (280-208)+" מאיות קילומטר",
    decimal(closest),
    new Set([3.7,3.07,3.70,3.17,3.71]).size+" ערכים",
    range.length+" סימונים",
    (5*10-48)+" מאיות ליטר",
    decimal([504,540,514].sort((a,b)=>a-b)[1])+" מילימטרים",
    decimal(Math.max(...distinct.filter(n=>n<80))),
    (Math.abs(94-100)-Math.abs(103-100))+" סנטימטרים",
  ]);
});

it("reconciles units and regrouping including amounts greater than one", () => {
  expect(answers("decimal-place-workshop").slice(12)).toEqual([
    decimal(75+48)+" ליטרים",
    decimal(320-85-106)+" מטרים",
    decimal(1250-475-380)+" שקלים",
    decimal(35*6)+" מטרים",
    decimal((234-18)/3)+" קילוגרם",
    (100-47-38-9)+" משבצות",
    decimal(150+26-8)+" קילומטרים",
    decimal(400-265-58)+" קילוגרם",
    decimal((140-20)/2)+" קילוגרם",
    decimal(1025-986)+" קילומטר",
    (90+27-36)+" מאיות",
    (4*240+70-1000)+" גרם",
  ]);
  for (const slug of Object.keys(reviews)) {
    const added = measurementPractice(slug).slice(12);
    expect(added.every(t => "hint" in t && typeof t.hint === "string" && t.hint.length >= 20 && t.why.length > 30)).toBe(true);
  }
});

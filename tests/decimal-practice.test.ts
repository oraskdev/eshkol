import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/decimal-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);
const decimal = (hundredths: number) => (hundredths/100).toFixed(2);

it("checks comparisons in hundredths, including distance, volume and digit constraints", () => {
  const choices = [26,29,62,69,92,96].sort((a,b)=>Math.abs(a-50)-Math.abs(b-50));
  expect(answers("decimal-comparison")).toEqual([
    "בלוח הראשון ב־"+(6*10-57)+" משבצות", Math.abs(4*10-40)+" צעדים",
    10-9===1 ? "השני בסנטימטר אחד" : "", "הרוכב הראשון ב־"+(103-98)+" מאיות קילומטר",
    decimal(Math.min(980,975,990))+" שניות", String((69+71)/200), decimal(5*10),
    (82-80)/2===1 ? "מאית ליטר אחת" : "", decimal(37-1), decimal((92+100)/2),
    "בגדול ב־"+(2*50-80)+" מאיות ליטר",decimal(choices[0]),
  ]);
});

it("checks regrouping, cross-unit changes and missing measurements in whole hundredths", () => {
  expect(answers("decimal-place-workshop")).toEqual([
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
    expect(tasks).toHaveLength(12);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(24);
});

import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/division-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);

it("interprets incomplete groups, packing capacity and inverse bounds", ()=>{
  const full = Math.floor;
  const boxes = Math.ceil;
  expect(answers("fair-division-remainders")).toEqual([
    43%6===1 ? full(43/6)+" גולות לכל ילד וגולה אחת בקופסה" : "",
    boxes(38/5)+" ארגזים", full(61/8)+" שרשראות וחסרים "+(8-61%8)+" חרוזים",
    full(52/6)+" מחברות ועודף של "+(52%6)+" שקלים", (9*7-57)+" מושבים",
    (boxes(46/6)*6-46)+" מקומות פנויים",
    full(36/4)-full(35/4)===1 ? "במדבקה אחת לכל קבוצה" : "",
    "מקום "+(74%9)+" בעמוד "+boxes(74/9),
    67%5-67%6===1 ? "בשורות של שישה נשאר שתיל אחד פחות" : "",
    boxes(28/6)+boxes(17/6)===boxes(45/6) ? "לא חוסכים קלמרים" : "",
    (94%8)/3+" כרטיסים", (9*7-1)+" קלפים",
  ]);
});

it("checks quotient digits, valid remainders and reverse division", ()=>{
  const result = (n:number,d:number)=> "המנה "+Math.floor(n/d)+" והשארית "+(n%d);
  expect(answers("long-division-with-remainder")).toEqual([
    result(638,4),result(824,8),result(963,7),result(735,5),result(905,6),result(1259,3),result(742,6),
    "המחולק הוא "+(208*9+7),result(3017,5),result(216*4+3+1,4),
    "המחלק הוא "+(1583-7)/197,"המספר הוא "+(305*7-1),
  ]);
});

it("matches unique published problems to complete answer reviews", ()=>{
  const prompts=new Set<string>();
  for(const [slug,review] of Object.entries(reviews)){
    const tasks=measurementPractice(slug);
    expect(tasks).toHaveLength(12);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(24);
});

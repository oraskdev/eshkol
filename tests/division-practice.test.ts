import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice, practicePrompts } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/division-practice-answers.json";

const answers = (slug: string) => measurementPractice(slug).map(t=>t.answer);

it("interprets incomplete groups, packing capacity and inverse bounds", ()=>{
  const full = Math.floor;
  const boxes = Math.ceil;
  expect(answers("fair-division-remainders").slice(0,12)).toEqual([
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
  expect(answers("long-division-with-remainder").slice(0,12)).toEqual([
    result(638,4),result(824,8),result(963,7),result(735,5),result(905,6),result(1259,3),result(742,6),
    "המחולק הוא "+(208*9+7),result(3017,5),result(216*4+3+1,4),
    "המחלק הוא "+(1583-7)/197,"המספר הוא "+(305*7-1),
  ]);
});

it("matches unique published problems to complete answer reviews", ()=>{
  const prompts=new Set<string>();
  for(const [slug,review] of Object.entries(reviews)){
    const tasks=measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    tasks.forEach(t=>prompts.add(t.prompt));
    expect(tasks.map(t=>({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(review);
  }
  expect(prompts.size).toBe(48);
});

it("distinguishes complete sets, changes in capacity and indivisible leftovers", () => {
  const full = Math.floor;
  const extra = (n:number, d:number) => Math.ceil(n / d) * d - n;
  expect(answers("fair-division-remainders").slice(12)).toEqual([
    32%3 === 2 ? full(32/3)+" לוחות ושני ילדים ימתינו" : "",
    extra(69,8)+" כיסאות", extra(47,4) === 1 ? "תפוח אחד" : "",
    Math.ceil(72/9)+" עליות", (53%5)+" עוזרים בחמישיות ו־"+(53%6)+" בשישיות",
    (full(19/6)+full(17/6))+" קטעים", Math.min(full(37/2),16)+" משתתפים",
    "מ־"+(6*7+1)+" עד "+(7*7-1)+" עפרונות",
    26+4 === 6*5 ? "כן, כל שש התיקיות יהיו מלאות" : "",
    (82-10)/6+" אסימונים", Math.ceil((14*5-63)/4)+" חבילות",
    5-(58%6) === 1 ? "תלמיד אחד" : "",
  ]);
});

it("checks place value, inverse bounds and regrouped remainders independently", () => {
  const q = (n:number,d:number) => Math.floor(n/d);
  const result = (n:number,d:number) => "המנה "+q(n,d)+" והשארית "+(n%d);
  expect(answers("long-division-with-remainder").slice(12)).toEqual([
    q(846,7)%100 === 20 ? "בטור העשרות, שארית "+(846%7) : "",
    q(918,9)%100 === 2 ? "אפס בעשרות, המנה "+q(918,9) : "",
    (1256/8)+" ספרים",result(757,6),String(304*5+1),result(212*4+3+9,4),
    q(2436,8)%100 === 4 ? "אפס וארבע, שארית "+(2436%8) : "",
    "הספרה "+((284*6+2)%10), (q(965,9)-q(929,9))+" תיבות",
    (3015%7)+" מדבקות", ((q(4082,8)+1)*8-4082)+" יחידות",
    (2197-1)/366 > 1 ? "המחלק "+(2197-1)/366+", והשארית קטנה ממנו" : "",
  ]);
});

it("publishes a separate hint for each new problem while keeping the solutions in the print path", () => {
  const hints = new Set<string>();
  for (const slug of Object.keys(reviews)) {
    const shown = practicePrompts(slug);
    expect(shown).toHaveLength(24);
    for (const item of shown.slice(12)) {
      expect(Object.keys(item).sort()).toEqual(["hint","prompt"]);
      expect(item.hint?.length).toBeGreaterThanOrEqual(20);
      hints.add(item.hint!);
    }
  }
  expect(hints.size).toBe(24);
});

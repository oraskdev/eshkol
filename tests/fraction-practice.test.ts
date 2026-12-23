import { isolateMath } from "../src/lib/learning/math-direction";
import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/fraction-practice-answers.json";

const half = "fraction-benchmark";
const same = "equivalent-fractions-number-line";
const answers = (slug: string) => measurementPractice(slug).map(t => t.answer);

it("binds the two independent sets of twenty-four questions to reviewed solutions", () => {
  const prompts = new Set<string>();
  for (const slug of [half, same] as const) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(24);
    tasks.forEach(t => prompts.add(t.prompt));
    expect(tasks.map(t => ({ sha256: workedTaskDigest(t), answer: t.answer }))).toEqual(reviews[slug]);
  }
  expect(prompts.size).toBe(48);
});

it("checks the half boundary, strict inequalities, distances and changes in the whole", () => {
  const compare = (v: number) => v < 0.5 ? "פחות מחצי" : v > 0.5 ? "יותר מחצי" : "בדיוק חצי";
  const minExtra = (n: number, total: number) => Math.floor(total / 2) + 1 - n;
  expect(answers(half).slice(0,12)).toEqual([
    compare(3/8), compare((2+2)/6), compare(5/10), 3/5 > 0.5 ? "אחרי האמצע" : "לפני האמצע",
    12/2 - (2+3) === 1 ? "חלקה אחת" : "", minExtra(8,20) + " עמודים",
    2/5 < 3/4 - 1/4 ? "גל" : "אלון", "המונה " + (Math.ceil(12/2)-1),
    (7-3-8/2) + " פלחים", "בכד השני יש " + (24/3-12/2) + " כוסות יותר",
    Math.abs(3/8-.5) > Math.abs(4/10-.5) ? "ארבע עשיריות" : "שלוש שמיניות",
    (6/.5 - (6+4)) + " תאים",
  ]);
});

it("checks equivalent positions by scaling unit lengths and intersecting interior ticks", () => {
  const common = [1,2,3].filter(i => Number.isInteger(i / 4 * 6));
  expect(answers(same).slice(0,12)).toEqual([
    (4/2) + " קטעים", (6/3) + " שישיות", (6/8*4) + " רבעים", (2/5*10) + " חלקים",
    (2/3*12) + " קטעים", 4/5 > 3/4 ? "ארבע חמישיות" : "שלושה רבעים",
    (4/6*3) + " שלישים", (3/.25) + " קטעים", ((7-1)/10*5) + " חמישיות",
    ((3/4-1/2)*12) + " קטעים", common.length === 1 ? "נקודה אחת" : "",
    (9/.75-9) + " קטעים",
  ]);
});

it("keeps numerators and denominators together in RTL equations without grouping quiz alternatives", () => {
  expect(isolateMath("ולכן 3/4 = 6/8.").replace(/\u00a0/g, " ")).toBe("ולכן \u20663/4 = 6/8\u2069.");
  expect(isolateMath("2/3 = 8/12 וגם 1/2 + 1/2 = 1").replace(/\u00a0/g, " ")).toBe("\u20662/3 = 8/12\u2069 וגם \u20661/2 + 1/2 = 1\u2069");
  expect(isolateMath("8/12  /  6/12  /  9/12")).toBe("8/12  /  6/12  /  9/12");
});

it("checks selected groups, complements, changing totals and target differences", () => {
  expect(answers("fraction-of-a-set-counters").slice(0,12)).toEqual([
    16*3/4+" חרוזים", (35-35*2/5)+" שתילים", 48*5/6+" דקות",
    (27*2/3-27/3)+" ילדים", (32*3/8-5)+" קלפים", (60/2-60*4/10)+" תמונות",
    "אורי קרא "+(45*2/3-36*3/4)+" עמודים יותר", (40-40*2/5-40/4)+" קוביות",
    (54*2/3/(54/6))+" מעטפות", (36-36/3)*(1-3/4)+" כוסות",
    "ב־"+(30*3/5-10), (72*2/3-72*7/12)+" תחנות",
  ]);
});

it("rebuilds each whole and checks what changes after the initial grouping", () => {
  expect(answers("whole-from-unit-fraction").slice(0,12)).toEqual([
    7*2+" פרחים", 5*3+" פירות", 6*4+" אבנים", (4*6-4)+" דפים",
    3*8/2+" קלפים", (8*3+5)+" סנטימטרים",
    7*3-5*4===1 ? "המקהלה השנייה גדולה בילד אחד" : "", 9*3+" סנטימטרים",
    (8*4-10)+" תפוחים", 5*6*2+" גולות", 12*2/4+" מדבקות", (5*8-26-9)+" מקומות",
  ]);
});

it("matches the reviewed answers for each group model without reusing prompts", () => {
  const prompts = new Set<string>();
  for (const slug of ["fraction-of-a-set-counters", "whole-from-unit-fraction"] as const) {
    const rows = measurementPractice(slug);
    expect(rows).toHaveLength(24);
    rows.forEach(t => prompts.add(t.prompt));
    expect(rows.map(t => ({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(reviews[slug]);
  }
  expect(prompts.size).toBe(48);
});

it("keeps spaced division signs inside equations without interpreting clock times as division", () => {
  expect(isolateMath("בשעה 12:30 חישבנו 24 : 3 = 8.").replace(/\u00a0/g, " ")).toBe("בשעה 12:30 חישבנו \u206624 : 3 = 8\u2069.");
});

it("checks unlike denominators in common units, including differences and regrouping", () => {
  const result = answers("add-fractions-unlike-denominators").slice(0,12);
  // Work in tenths, eighths or twelfths to avoid floating point comparisons.
  expect(result).toEqual([
    (4/2+4/4===3) ? "שלושה רבעי ליטר" : "",
    (6/3+6/6===6/2) ? "חצי קילומטר" : "",
    (2*10/5+3===7) ? "שבע עשיריות" : "",
    (1+8/4===3) ? "שלוש שמיניות שעה" : "",
    (12/3+12/4)+" חלקים מתוך 12",
    (3+4/2===5) ? "כוס ורבע" : "",
    (10-2*10/5-10/2===1) ? "עשירית אחת" : "",
    (12-2*12/3-12/4===1) ? "חלק אחד מתוך 12" : "",
    (12/2+12/6-12/4-12/3===1) ? "הראשונה בחלק אחד מתוך 12 של מטר" : "",
    (3*12/4+2*12/3-12)+" חלקים מתוך 12",
    (6/3+6/2+1===6) ? "שק אחד" : "",
    (1000-1000/5-3*1000/4)+" גרם",
  ]);
});

it("checks whole units, remainders, differences and sharing of leftover thirds", () => {
  const left = 19-8;
  const sum = (4+3)+(8+3);
  const poured = 3*5+1-4;
  expect(answers("mixed-number-improper-fraction").slice(0,12)).toEqual([
    (2*3+1)+" שלישים", Math.floor(11/4)+" אריחים ו־"+(11%4)+" רבעים",
    (15%5===0 ? 15/5+" ליטרים ללא שארית" : ""), 4.5*2+" קפיצות",
    (2*5+3)+" חמישיות", 3*6-17===1 ? "צעד אחד" : "",
    Math.floor(left/8)===1 ? "פיצה אחת ו־"+(left%8)+" שמיניות" : "",
    sum%4===2 ? Math.floor(sum/4)+" מטרים וחצי" : "",
    poured%5===2 ? Math.floor(poured/5)+" ליטרים ושתי חמישיות" : "",
    4*3+2-13===1 ? "רמי בשליש קילומטר" : "",
    "המונה הוא "+(3*8+5), (3*2+3/3)+" גיליונות",
  ]);
});

it("binds all reviewed strip exercises to unique questions and explanations", () => {
  const prompts = new Set<string>();
  for (const slug of ["add-fractions-unlike-denominators", "mixed-number-improper-fraction"] as const) {
    const rows = measurementPractice(slug);
    expect(rows).toHaveLength(24);
    rows.forEach(t => prompts.add(t.prompt));
    expect(rows.map(t => ({sha256:workedTaskDigest(t),answer:t.answer}))).toEqual(reviews[slug]);
  }
  expect(prompts.size).toBe(48);
});

it("checks both directions of the fraction model, changing bases and remaining amounts", () => {
  const cases = {
    "fraction-of-a-set-counters": [
      42 - 42*2/7, 28*3/4/3, 30/5*2/4, 56*(1-3/8-1/2), 45*(3-2)/5, 64-(64*5/8-6),
      24/2+18*2/3, 36-36*3/4*2/3, 80*2/5-80*3/10, 48*2/3-48*3/8, (60-60/4-60/3)/5, 32-32/4/2,
    ],
    "whole-from-unit-fraction": [
      9*4, 8*3-8, 6*2*2, 4*8/4, 6*6-31, 5*4-6*3,
      7*3-(7+3), 7*4/2, 9*3+4-2, 3*4*2-5, 5*8-2*8, 25-9*2,
    ],
  };
  for (const [slug, expected] of Object.entries(cases)) {
    const rows = measurementPractice(slug).slice(12);
    expect(rows.map(t => Number(t.answer.split(" ")[0]))).toEqual(expected);
    expect(rows.every(t => "hint" in t && typeof t.hint === "string" && t.hint.length >= 20 && t.why.length >= 30)).toBe(true);
  }
});

it("checks each new half and number-line problem independently, including endpoints and changing totals", () => {
  const aboveHalf = (total: number) => Math.floor(total / 2) + 1;
  const distance = (fraction: number) => Math.abs(fraction * 60 - 30);
  const common = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].find(i => i % 3 === 0 && i % 4 === 0);
  const checks = [
    [aboveHalf(18)-8, 11-16/2, aboveHalf(15)-7, 24*(5/8-.5), distance(2/5)-distance(7/12),
     12-6, 30-2*(30*4/10), [1,2,3,4,5,6,7,8].filter(i => i/9>.5).length, 7*2-1,
     (12+4)/2-5, 1000*(3/10+1/4-.5), 8/2+12*2/3-(8+12)/2],
    [12*5/6, 3*(1-6/9), (1/4+3/8)*8, 10/2+1, 24/36*6,
     Array.from({length:11},(_,i)=>i).filter(i => Number.isInteger(i/10*5)).length,
     7/4*8, (8/10-3/5)*10, 12-6, (4/5-2/5)*30, common!, (1/3+2/3)/2*12],
  ];
  [half,same].forEach((slug,k) => {
    const rows = measurementPractice(slug).slice(12);
    expect(rows.every(t => "hint" in t && typeof t.hint === "string" && t.hint.length >= 20 && t.why.length >= 30)).toBe(true);
    rows.forEach(({answer},i) => {
      const count = answer.endsWith(" אחד") ? 1 : Number(answer.split(" ")[0]);
      expect(count).toBeCloseTo(checks[k][i], 8);
    });
  });
});

it("recomputes both sets of strip problems in the unit asked for, including overflows", () => {
  const expected = {
    "add-fractions-unlike-denominators": [
      60*(1/4+2/5), 1000*(1-1/2-3/8), 15*(1-2/3-1/5), 1000*(3/4+2/5-1),
      24*(3/8+1/3), 60*(1-1/6-1/4)/5, 30*(4/5-2/5-1/3), 60*(1/2+1/4-1/3-2/5),
      12*(1/2+1/3+1/4-1), 90-100*(3/5+1/4), 120*(5/6+3/8-1), 2*(1/3+1/4)*6,
    ],
    "mixed-number-improper-fraction": [
      3*3+2, 5*4-17, 4*(5+2), 23%8, 4*(1.5+1.25), 19-(2*6+3), 17+9-20,
      Math.floor(14/(3+1)), 2*4+3-5, (3+1/5-1-4/5)*5, 3*6+1-5, 4*(4.5/2-1.5),
    ],
  };
  for (const [slug, counts] of Object.entries(expected)) {
    const tasks = measurementPractice(slug).slice(12);
    expect(tasks.length).toBe(counts.length);
    tasks.forEach((task, index) => {
      const count = /^(חלק אחד מתוך 60|שורה אחת)$/.test(task.answer) ? 1 : Number(task.answer.split(" ")[0]);
      expect(count).toBeCloseTo(counts[index], 8);
      expect("hint" in task && typeof task.hint === "string" && task.hint.length >= 20).toBe(true);
      expect(task.why.length).toBeGreaterThan(30);
    });
  }
});

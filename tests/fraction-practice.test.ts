import { isolateMath } from "../src/lib/learning/math-direction";
import { expect, it } from "vitest";
import { workedTaskDigest } from "../src/lib/editorial/verified-worksheet-tasks";
import { measurementPractice } from "../src/lib/learning/measurement-practice";
import reviews from "../content/completion/fraction-practice-answers.json";

const half = "fraction-benchmark";
const same = "equivalent-fractions-number-line";
const answers = (slug: string) => measurementPractice(slug).map(t => t.answer);

it("binds the two independent sets of twelve questions to reviewed solutions", () => {
  const prompts = new Set<string>();
  for (const slug of [half, same] as const) {
    const tasks = measurementPractice(slug);
    expect(tasks).toHaveLength(12);
    tasks.forEach(t => prompts.add(t.prompt));
    expect(tasks.map(t => ({ sha256: workedTaskDigest(t), answer: t.answer }))).toEqual(reviews[slug]);
  }
  expect(prompts.size).toBe(24);
});

it("checks the half boundary, strict inequalities, distances and changes in the whole", () => {
  const compare = (v: number) => v < 0.5 ? "פחות מחצי" : v > 0.5 ? "יותר מחצי" : "בדיוק חצי";
  const minExtra = (n: number, total: number) => Math.floor(total / 2) + 1 - n;
  expect(answers(half)).toEqual([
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
  expect(answers(same)).toEqual([
    (4/2) + " קטעים", (6/3) + " שישיות", (6/8*4) + " רבעים", (2/5*10) + " חלקים",
    (2/3*12) + " קטעים", 4/5 > 3/4 ? "ארבע חמישיות" : "שלושה רבעים",
    (4/6*3) + " שלישים", (3/.25) + " קטעים", ((7-1)/10*5) + " חמישיות",
    ((3/4-1/2)*12) + " קטעים", common.length === 1 ? "נקודה אחת" : "",
    (9/.75-9) + " קטעים",
  ]);
});

it("keeps numerators and denominators together in RTL equations without grouping quiz alternatives", () => {
  expect(isolateMath("ולכן 3/4 = 6/8.")).toBe("ולכן \u20663/4 = 6/8\u2069.");
  expect(isolateMath("2/3 = 8/12 וגם 1/2 + 1/2 = 1")).toBe("\u20662/3 = 8/12\u2069 וגם \u20661/2 + 1/2 = 1\u2069");
  expect(isolateMath("8/12  /  6/12  /  9/12")).toBe("8/12  /  6/12  /  9/12");
});

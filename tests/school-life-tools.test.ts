import { expect, it } from "vitest";
import { schoolLifeTools } from "../src/lib/learning/school-life-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";

// Expected results for each documented example, worked out by hand.
const expected: [slug: string, result: string][] = [
  ["weighted-three-grades", "78 נקודות"], // (1600+2700+3500)/100
  ["average-after-test", "84 נקודות"], // (82·4+92)/5 = 420/5
  ["next-test-needed", "86 במבחן הבא"], // 80·4 − 78·3 = 320 − 234
  ["sqrt-factor", "80 נקודות אחרי פקטור"], // 10·√64
  ["bagrut-units-average", "89.090909 נקודות"], // (450+340+190)/11 = 980/11
  ["bagrut-subject-final", "79.6 נקודות"], // 88·0.3 + 76·0.7 = 26.4 + 53.2
  ["fahrenheit-to-celsius", "37 מעלות צלזיוס"], // (98.6−32)·5/9 = 66.6·5/9
  ["sqm-to-dunam", "2.5 דונם"], // 2500/1000
  ["water-bill-liters", "200 ליטר ביום"], // 12000 L / 60
  ["decimal-hours", "2.75 שעות"], // 2 + 45/60
  ["right-triangle-leg", "12 יחידות אורך"], // √(169−25)
  ["annulus-area", "50.265482 יחידות שטח"], // π(25−9) = 16π
  ["triangular-prism-volume", "120 יחידות נפח"], // 6·4/2·10
  ["triangle-third-angle", "65 מעלות"], // 180−50−65
  ["similar-triangles-side", "15 יחידות אורך"], // 6·10/4
  ["arith-term-index", "16"], // (50−5)/3 + 1
  ["equation-both-sides", "5"], // (18−3)/(5−2)
  ["molar-mass-chon", "180.156 גרם למול"], // 72.066 + 12.096 + 95.994
  ["moles-from-mass", "2 מול"], // 36/18
  ["molarity", "0.2 מול לליטר (M)"], // 5.85/58.5 = 0.1 mol, /0.5 L
  ["dilution-volume", "200 מ״ל נפח סופי"], // 2·50/0.5
  ["mass-percent", "10 %"], // 20/200
  ["ph-from-hydrogen", "3"], // −log₁₀ 10⁻³
  ["mechanical-power", "300 וואט"], // 1200/4
  ["thin-lens-image", "15 ס״מ"], // 10·30/20
  ["lens-magnification", "0.5 × גודל העצם"], // 10/20
  ["momentum", "6 ק״ג·מ׳/ש׳"], // 0.15·40
  ["half-life-remaining", "10 גרם"], // 80·(½)³
  ["efficiency", "75 %"], // 450/600
  ["tip-split", "100.8 ₪ לסועד"], // 360·1.12/4 = 403.2/4
  ["stacked-discount", "126 ₪"], // 200·0.7·0.9
  ["buy-get-free", "33.333333 % הנחה בפועל"], // 1/3
  ["sleep-hours", "8.25 שעות שינה"], // 22:30 → 06:45 = 495 min
  ["book-reading-time", "5 שעות קריאה"], // 60000 words / 200 = 300 min
  ["savings-weeks", "12 שבועות"], // ⌈900/75⌉
  ["trip-cost-per-student", "100 ₪ לתלמיד"], // 2400/32 + 25 = 75 + 25
  ["inverse-proportion", "15 ימים"], // 6·10/4
  ["combined-class-average", "82.727273 נקודות"], // (2400+2150)/55 = 4550/55
  ["binary-to-decimal", "45"], // 32+8+4+1
  [
    "pythagorean-triple-check",
    "כן. 3² + 4² = 9 + 16 = 25 = 5². זו שלשה פיתגורית.",
  ],
];

it("adds forty new tools once each and keeps tool slugs unique", () => {
  expect(schoolLifeTools).toHaveLength(40);
  expect(schoolLifeTools.map((t) => t.slug)).toEqual(
    expected.map(([slug]) => slug),
  );
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});

it.each(expected)("computes the documented example for %s", (slug, result) => {
  const t = findTool("tool-" + slug)!;
  expect(t).toBeTruthy();
  expect(evaluateTool(t, t.fields.map((f) => f[1]).join(","))).toBe(result);
});

it("rejects inputs outside each formula's domain", () => {
  const run = (slug: string, raw: string) =>
    evaluateTool(findTool("tool-" + slug)!, raw);
  expect(() => run("next-test-needed", "60,3,95")).toThrow(); // needs 200
  expect(() => run("weighted-three-grades", "80,0,90,0,70,0")).toThrow();
  expect(() => run("bagrut-units-average", "90,12,80,3,70,2")).toThrow();
  expect(() => run("right-triangle-leg", "5,13")).toThrow();
  expect(() => run("triangle-third-angle", "100,80")).toThrow();
  expect(() => run("annulus-area", "3,5")).toThrow();
  expect(() => run("arith-term-index", "5,3,51")).toThrow();
  expect(() => run("equation-both-sides", "2,1,2,5")).toThrow();
  expect(() => run("dilution-volume", "0.5,50,2")).toThrow();
  expect(() => run("thin-lens-image", "10,10")).toThrow();
  expect(() => run("efficiency", "700,600")).toThrow();
  expect(() => run("sleep-hours", "24,0,6,0")).toThrow();
  expect(() => run("sleep-hours", "7,0,7,0")).toThrow();
  expect(() => run("binary-to-decimal", "1021")).toThrow();
  expect(() => run("fahrenheit-to-celsius", "-500")).toThrow();
  expect(() => run("pythagorean-triple-check", "3,4.5,5")).toThrow();
  expect(run("pythagorean-triple-check", "8,6,7")).toBe(
    "לא. 6² + 7² = 85, ואילו 8² = 64.",
  );
  expect(run("pythagorean-triple-check", "13,5,12")).toBe(
    "כן. 5² + 12² = 25 + 144 = 169 = 13². זו שלשה פיתגורית.",
  );
  expect(run("next-test-needed", "95,3,70")).toBe("0 במבחן הבא"); // 280 − 285 < 0;
  expect(run("savings-weeks", "500,600,50")).toBe("0 שבועות");
  expect(run("thin-lens-image", "10,5")).toMatch(/10 ס״מ$/); // virtual image, −10
  expect(run("sleep-hours", "13,0,15,30")).toBe("2.5 שעות שינה");
});

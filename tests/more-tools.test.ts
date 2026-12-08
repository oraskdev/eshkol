import { expect, it } from "vitest";
import { moreTools } from "../src/lib/learning/more-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";

// Expected results for each documented example, worked out by hand.
const expected: [slug: string, result: string][] = [
  ["sample-std-four", "4"], // mean 76, (36+4+4+4)/3 = 16, √16
  ["mean-absolute-deviation-four", "3"], // mean 6, (4+2+0+6)/4
  ["percentile-rank", "52 %"], // (12 + 2/2)/25
  ["value-from-z", "82"], // 70 + 1.5·8
  ["coefficient-of-variation", "7.5 %"], // 6/80
  ["at-least-one-success", "87.5 %"], // 1 − 0.5³
  ["union-independent", "65 %"], // 30 + 50 − 15
  ["binomial-exact", "37.5 %"], // C(4,2)/2⁴ = 6/16
  ["expected-trials-until-success", "5 ניסיונות בממוצע"], // 1/0.2
  ["factorial-trailing-zeros", "31 אפסים"], // 25 + 5 + 1
  ["prime-count", "25 (כמות הראשוניים)"], // primes up to 100
  ["fraction-of-amount", "90"], // 120/4·3
  ["inscribed-angle", "50 מעלות"], // 100/2
  ["polygon-sides-from-angle", "9 צלעות"], // 360/(180−140)
  ["hemisphere-volume", "56.548668 יחידות נפח"], // ⅔π·27 = 18π
  ["square-pyramid-surface", "96 יחידות שטח"], // 36 + 2·6·5
  ["circle-radius-from-area", "5.641896 יחידות אורך"], // √(100/π)
  ["chord-length", "10 יחידות אורך"], // 2·10·sin 30°
  ["ohm-voltage", "9 וולט"], // 0.2·45
  ["resistors-series", "650 אוהם"], // 100+220+330
  ["mass-from-density", "27 גרם"], // 2.7·10
  ["hydrostatic-pressure", "98,000 פסקל"], // 1000·9.8·10
  ["spring-force", "10 ניוטון"], // 200·0.05
  ["charge-from-current", "60 קולון"], // 0.5·120
  ["braking-distance", "40 מטרים"], // 72 km/h = 20 m/s, 400/10
  ["kwh-to-joules", "7,200,000 ג׳אול"], // 2·3.6·10⁶
  ["map-length-from-real", "24 ס״מ במפה"], // 1,200,000 cm / 50,000
  ["population-density", "2,500 תושבים לקמ״ר"], // 45000/18
  ["slope-percent", "5 %"], // 15/300
  ["temperature-altitude", "17 מעלות צלזיוס"], // 30 − 6.5·2
  ["loan-monthly-payment", "1,032.8 ₪ לחודש"], // 12000·0.005/(1−1.005⁻¹²) ≈ 1032.797
  ["trip-fuel-cost", "150 ₪"], // 300/15·7.5
  ["cooking-time-per-kg", "120 דקות"], // 2.5·40 + 20
  ["mode-five", "השכיח הוא 5, והוא מופיע 3 פעמים מתוך 5."],
  ["decimal-to-base", "10 בבסיס 3 נכתב 101, כי 1·9 + 0·3 + 1·1 = 10."],
  [
    "proper-divisor-sum",
    "סכום המחלקים של 28 בלי המספר עצמו הוא 28. הסכום שווה למספר, ולכן הוא משוכלל.",
  ], // 1+2+4+7+14
  ["mixed-to-improper", "3 ו־2/5 = 17/5"], // 3·5 + 2
  ["improper-to-mixed", "17/5 = 3 ו־2/5"],
  ["simplify-fraction", "18/24 = 3/4 (חילקנו את המונה ואת המכנה ב־6)."],
  ["time-zone", "במקום השני השעה 16:00, באותו יום."], // 9:00 + 7 h
];

it("adds forty new tools once each and keeps tool slugs unique", () => {
  expect(moreTools).toHaveLength(40);
  expect(moreTools.map((t) => t.slug)).toEqual(expected.map(([slug]) => slug));
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  for (const t of moreTools) expect(instruments).toContain(t);
});

it.each(expected)("computes the documented example for %s", (slug, result) => {
  const t = findTool("tool-" + slug)!;
  expect(t).toBeTruthy();
  expect(evaluateTool(t, t.fields.map((f) => f[1]).join(","))).toBe(result);
});

it("rejects inputs outside each formula's domain", () => {
  const run = (slug: string, raw: string) =>
    evaluateTool(findTool("tool-" + slug)!, raw);
  expect(() => run("percentile-rank", "20,10,25")).toThrow();
  expect(() => run("percentile-rank", "3,0,25")).toThrow();
  expect(() => run("value-from-z", "1,70,0")).toThrow();
  expect(() => run("coefficient-of-variation", "5,0")).toThrow();
  expect(() => run("at-least-one-success", "120,3")).toThrow();
  expect(() => run("at-least-one-success", "50,2.5")).toThrow();
  expect(() => run("binomial-exact", "4,5,50")).toThrow();
  expect(() => run("binomial-exact", "2000,1,50")).toThrow();
  expect(() => run("expected-trials-until-success", "0")).toThrow();
  expect(() => run("factorial-trailing-zeros", "-5")).toThrow();
  expect(() => run("prime-count", "20000000")).toThrow();
  expect(() => run("fraction-of-amount", "3,0,120")).toThrow();
  expect(() => run("inscribed-angle", "360")).toThrow();
  expect(() => run("polygon-sides-from-angle", "130")).toThrow(); // 360/50
  expect(() => run("polygon-sides-from-angle", "180")).toThrow();
  expect(() => run("chord-length", "10,400")).toThrow();
  expect(() => run("hydrostatic-pressure", "-1,1000")).toThrow();
  expect(() => run("braking-distance", "72,0")).toThrow();
  expect(() => run("population-density", "100,0")).toThrow();
  expect(() => run("loan-monthly-payment", "12000,6,0")).toThrow();
  expect(() => run("decimal-to-base", "10,10")).toThrow();
  expect(() => run("decimal-to-base", "2.5,3")).toThrow();
  expect(() => run("proper-divisor-sum", "0")).toThrow();
  expect(() => run("mixed-to-improper", "3,7,5")).toThrow();
  expect(() => run("improper-to-mixed", "17,0")).toThrow();
  expect(() => run("simplify-fraction", "3,0")).toThrow();
  expect(() => run("time-zone", "24,0,2,9")).toThrow();
  expect(() => run("time-zone", "9,0,2,9.1")).toThrow();
  expect(() => run("mode-five", "1,2,3,4")).toThrow();
});

it("handles edge cases with exact results", () => {
  const run = (slug: string, raw: string) =>
    evaluateTool(findTool("tool-" + slug)!, raw);
  expect(run("mode-five", "1,2,3,4,5")).toBe("אין שכיח: כל ערך מופיע פעם אחת.");
  expect(run("mode-five", "7,4,7,4,9")).toBe(
    "יש כמה שכיחים: 4, 7. כל אחד מופיע 2 פעמים מתוך 5.",
  );
  expect(run("proper-divisor-sum", "12")).toBe(
    "סכום המחלקים של 12 בלי המספר עצמו הוא 16. הסכום גדול מהמספר, ולכן הוא שופע.",
  ); // 1+2+3+4+6
  expect(run("proper-divisor-sum", "9")).toBe(
    "סכום המחלקים של 9 בלי המספר עצמו הוא 4. הסכום קטן מהמספר, ולכן הוא חסר.",
  ); // 1+3
  expect(run("decimal-to-base", "24,5")).toBe(
    "24 בבסיס 5 נכתב 44, כי 4·5 + 4·1 = 24.",
  );
  expect(run("improper-to-mixed", "15,5")).toBe("15/5 = 3 שלמים בדיוק");
  expect(run("simplify-fraction", "3,4")).toBe("השבר 3/4 כבר מצומצם.");
  expect(run("simplify-fraction", "0,7")).toBe("0/7 = 0");
  expect(run("time-zone", "22,30,2,9")).toBe("במקום השני השעה 05:30, למחרת.");
  expect(run("time-zone", "3,15,2,-5")).toBe("במקום השני השעה 20:15, ביום הקודם.");
  expect(run("time-zone", "10,0,2,5.5")).toBe("במקום השני השעה 13:30, באותו יום.");
  expect(run("loan-monthly-payment", "12000,0,12")).toBe("1,000 ₪ לחודש");
  expect(run("factorial-trailing-zeros", "4")).toBe("0 אפסים");
  expect(run("prime-count", "1")).toBe("0 (כמות הראשוניים)");
  expect(run("prime-count", "2")).toBe("1 (כמות הראשוניים)");
  expect(run("polygon-sides-from-angle", "60")).toBe("3 צלעות");
  expect(run("binomial-exact", "3,3,50")).toBe("12.5 %");
  expect(run("spring-force", "200,-0.05")).toBe("10 ניוטון");
});

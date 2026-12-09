import { expect, it } from "vitest";
import { curriculumTools3 } from "../src/lib/learning/curriculum-tools-3";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";
import { PUBLIC_PATHS } from "../src/lib/public-site";

// Expected results for each documented example, computed independently.
const expected: [slug: string, result: string][] = [
  ["animal-legs-count", "20 רגליים"], // 3·2 + 2·4 + 1·6
  ["coins-total", "35 ₪"], // 2·10 + 1·5 + 3·2 + 4·1
  ["clock-hands-angle", "75 מעלות"], // |30·3 − 5.5·30| = |90 − 165|
  ["geometric-mean", "6"], // √(4·9)
  ["depreciation-value", "49,130 ₪"], // 80,000·0.85³ = 80,000·0.614125
  ["centripetal-acceleration", "5 מ׳ לשנייה בריבוע"], // 10²/20
  ["friction-force", "60 ניוטון"], // 0.3·20·10
  ["latent-heat", "668 קילו־ג׳ול"], // 2·334
  ["light-travel-time", "499.011886 שניות"], // 149,600,000 / 299,792.458
  ["ideal-gas-pressure", "100 קילו־פסקל"], // 2·8.314·300 / 49.884 = 4,988.4/49.884
  ["ph-from-hydroxide", "11"], // pOH 3
  ["latitude-distance", "421.8 ק״מ"], // 3.8°·111
  ["population-doubling-time", "35.002789 שנים"], // ln2 / ln1.02
  ["annual-temperature-range", "15 מעלות"], // 24 − 9
];

// More independent cases for every tool.
const more: [slug: string, input: string, result: string][] = [
  ["animal-legs-count", "0,0,0", "0 רגליים"],
  ["animal-legs-count", "1,0,0", "2 רגליים"],
  ["animal-legs-count", "0,1,0", "4 רגליים"],
  ["animal-legs-count", "0,0,1", "6 רגליים"],
  ["animal-legs-count", "10,5,2", "52 רגליים"], // 20 + 20 + 12
  ["coins-total", "0,0,0,0", "0 ₪"],
  ["coins-total", "1,1,1,1", "18 ₪"],
  ["coins-total", "10,0,0,0", "100 ₪"],
  ["coins-total", "0,0,0,7", "7 ₪"],
  ["coins-total", "3,2,5,9", "59 ₪"], // 30 + 10 + 10 + 9
  ["clock-hands-angle", "12,0", "0 מעלות"],
  ["clock-hands-angle", "0,0", "0 מעלות"],
  ["clock-hands-angle", "6,0", "180 מעלות"],
  ["clock-hands-angle", "9,0", "90 מעלות"], // 270° the long way round
  ["clock-hands-angle", "15,0", "90 מעלות"], // 24-hour clock
  ["clock-hands-angle", "10,10", "115 מעלות"], // |300 − 55| = 245 → 360 − 245
  ["clock-hands-angle", "2,20", "50 מעלות"], // |60 − 110|
  ["clock-hands-angle", "6,30", "15 מעלות"], // |180 − 165|
  ["clock-hands-angle", "12,30", "165 מעלות"],
  ["clock-hands-angle", "11,59", "5.5 מעלות"], // |330 − 324.5|
  ["clock-hands-angle", "23,59", "5.5 מעלות"],
  ["geometric-mean", "2,8", "4"],
  ["geometric-mean", "1,2", "1.414214"], // √2
  ["geometric-mean", "5,5", "5"],
  ["geometric-mean", "0.25,4", "1"],
  ["geometric-mean", "3,12", "6"],
  ["depreciation-value", "1000,10,2", "810 ₪"], // 1,000·0.9²
  ["depreciation-value", "1000,50,3", "125 ₪"], // halved three times
  ["depreciation-value", "5000,0,4", "5,000 ₪"],
  ["depreciation-value", "1000,100,1", "0 ₪"],
  ["depreciation-value", "1000,20,0", "1,000 ₪"],
  ["depreciation-value", "100,25,2", "56.25 ₪"], // 100·0.75²
  ["depreciation-value", "0,15,3", "0 ₪"],
  ["centripetal-acceleration", "20,50", "8 מ׳ לשנייה בריבוע"],
  ["centripetal-acceleration", "3,0.5", "18 מ׳ לשנייה בריבוע"],
  ["centripetal-acceleration", "7,3", "16.333333 מ׳ לשנייה בריבוע"], // 49/3
  ["friction-force", "0.5,10,9.8", "49 ניוטון"],
  ["friction-force", "0,50,10", "0 ניוטון"], // frictionless surface
  ["friction-force", "1.2,5,10", "60 ניוטון"], // rubber can exceed 1
  ["friction-force", "0.1,3,9.8", "2.94 ניוטון"],
  ["latent-heat", "0.5,2260", "1,130 קילו־ג׳ול"], // boiling half a litre away
  ["latent-heat", "1,334", "334 קילו־ג׳ול"],
  ["latent-heat", "0.25,334", "83.5 קילו־ג׳ול"],
  ["light-travel-time", "0.384", "1.280886 שניות"], // the Moon
  ["light-travel-time", "299.792458", "1,000 שניות"],
  ["light-travel-time", "1", "3.335641 שניות"],
  ["light-travel-time", "227.9", "760.192573 שניות"], // Mars, mean orbit
  ["ideal-gas-pressure", "1,300,8.314", "300 קילו־פסקל"],
  ["ideal-gas-pressure", "0.5,400,10", "166.28 קילו־פסקל"],
  ["ideal-gas-pressure", "1,273,22.4", "101.326875 קילו־פסקל"], // ≈ 1 atm at 0 °C
  ["ph-from-hydroxide", "1", "14"],
  ["ph-from-hydroxide", "0.01", "12"],
  ["ph-from-hydroxide", "0.0000001", "7"], // neutral water
  ["ph-from-hydroxide", "0.5", "13.69897"],
  ["ph-from-hydroxide", "0.00002", "9.30103"],
  ["ph-from-hydroxide", "0.00000000000001", "0"],
  ["latitude-distance", "0,90", "9,990 ק״מ"], // equator to the North Pole
  ["latitude-distance", "-10,10", "2,220 ק״מ"], // across the equator
  ["latitude-distance", "32,32", "0 ק״מ"],
  ["latitude-distance", "-90,90", "19,980 ק״מ"],
  ["latitude-distance", "31.8,29.5", "255.3 ק״מ"], // Jerusalem to Eilat
  ["population-doubling-time", "1", "69.660717 שנים"],
  ["population-doubling-time", "3.5", "20.148792 שנים"],
  ["population-doubling-time", "7", "10.244768 שנים"],
  ["population-doubling-time", "100", "1 שנים"],
  ["population-doubling-time", "0.5", "138.975722 שנים"],
  ["annual-temperature-range", "-5,-20", "15 מעלות"],
  ["annual-temperature-range", "30,30", "0 מעלות"],
  ["annual-temperature-range", "2,-3", "5 מעלות"],
  ["annual-temperature-range", "33.5,12.5", "21 מעלות"],
];

it("adds fourteen new tools once each and keeps tool slugs unique", () => {
  expect(curriculumTools3).toHaveLength(14);
  expect(curriculumTools3.map((t) => t.slug)).toEqual(
    expected.map(([slug]) => slug),
  );
  expect(instruments).toHaveLength(268);
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const titles = instruments.map((t) => t.title);
  expect(new Set(titles).size).toBe(titles.length);
  for (const t of curriculumTools3) {
    expect(instruments).toContain(t);
    expect(PUBLIC_PATHS).toContain("/tools/" + t.slug);
  }
});

it.each(expected)("computes the documented example for %s", (slug, result) => {
  const t = findTool("tool-" + slug)!;
  expect(t).toBeTruthy();
  expect(evaluateTool(t, t.fields.map((f) => f[1]).join(","))).toBe(result);
});

it.each(more)("computes another case for %s (%s)", (slug, input, result) => {
  expect(evaluateTool(findTool("tool-" + slug)!, input)).toBe(result);
});

it("rejects inputs outside each formula's domain", () => {
  const run = (slug: string, raw: string) =>
    evaluateTool(findTool("tool-" + slug)!, raw);
  expect(() => run("animal-legs-count", "1.5,0,0")).toThrow();
  expect(() => run("animal-legs-count", "-1,0,0")).toThrow();
  expect(() => run("animal-legs-count", "1,2")).toThrow();
  expect(() => run("animal-legs-count", "x,1,1")).toThrow();
  expect(() => run("coins-total", "0.5,0,0,0")).toThrow();
  expect(() => run("coins-total", "0,-1,0,0")).toThrow();
  expect(() => run("coins-total", "1,1,1")).toThrow();
  expect(() => run("clock-hands-angle", "24,0")).toThrow();
  expect(() => run("clock-hands-angle", "3,60")).toThrow();
  expect(() => run("clock-hands-angle", "3,1.5")).toThrow();
  expect(() => run("clock-hands-angle", "2.5,0")).toThrow();
  expect(() => run("clock-hands-angle", "-1,0")).toThrow();
  expect(() => run("clock-hands-angle", "3")).toThrow();
  expect(() => run("geometric-mean", "0,9")).toThrow();
  expect(() => run("geometric-mean", "-4,9")).toThrow();
  expect(() => run("geometric-mean", "4,0")).toThrow();
  expect(() => run("depreciation-value", "1000,101,1")).toThrow();
  expect(() => run("depreciation-value", "1000,-1,1")).toThrow();
  expect(() => run("depreciation-value", "1000,10,1.5")).toThrow();
  expect(() => run("depreciation-value", "1000,10,-1")).toThrow();
  expect(() => run("depreciation-value", "-1,10,1")).toThrow();
  expect(() => run("centripetal-acceleration", "0,20")).toThrow();
  expect(() => run("centripetal-acceleration", "10,0")).toThrow();
  expect(() => run("centripetal-acceleration", "-10,20")).toThrow();
  expect(() => run("friction-force", "-0.1,20,10")).toThrow();
  expect(() => run("friction-force", "0.3,0,10")).toThrow();
  expect(() => run("friction-force", "0.3,20,0")).toThrow();
  expect(() => run("latent-heat", "0,334")).toThrow();
  expect(() => run("latent-heat", "2,0")).toThrow();
  expect(() => run("latent-heat", "-2,334")).toThrow();
  expect(() => run("light-travel-time", "0")).toThrow();
  expect(() => run("light-travel-time", "-1")).toThrow();
  expect(() => run("ideal-gas-pressure", "0,300,10")).toThrow();
  expect(() => run("ideal-gas-pressure", "1,0,10")).toThrow();
  expect(() => run("ideal-gas-pressure", "1,-5,10")).toThrow();
  expect(() => run("ideal-gas-pressure", "1,300,0")).toThrow();
  expect(() => run("ph-from-hydroxide", "0")).toThrow();
  expect(() => run("ph-from-hydroxide", "-0.001")).toThrow();
  expect(() => run("ph-from-hydroxide", "1.5")).toThrow();
  expect(() => run("ph-from-hydroxide", "2")).toThrow();
  expect(() => run("latitude-distance", "91,0")).toThrow();
  expect(() => run("latitude-distance", "0,-90.5")).toThrow();
  expect(() => run("latitude-distance", "x,1")).toThrow();
  expect(() => run("population-doubling-time", "0")).toThrow();
  expect(() => run("population-doubling-time", "-2")).toThrow();
  expect(() => run("annual-temperature-range", "9,24")).toThrow();
  expect(() => run("annual-temperature-range", "-20,-5")).toThrow();
});

import { expect, it } from "vitest";
import { curriculumTools } from "../src/lib/learning/curriculum-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";
import { PUBLIC_PATHS } from "../src/lib/public-site";

// Expected results for each documented example, computed independently.
const expected: [slug: string, result: string][] = [
  ["rectangle-perimeter", "22 ס״מ"], // 2·(7 + 4)
  ["rectangle-side-from-perimeter", "4 ס״מ"], // 22/2 − 7
  ["supplementary-angle", "115 מעלות"], // 180 − 65
  ["isosceles-base-angle", "70 מעלות"], // (180 − 40)/2
  ["circle-area-from-circumference", "11.459156 סמ״ר"], // 144/(4π) = 36/π
  ["final-velocity", "14 מטר לשנייה"], // 2 + 3·4
  ["free-fall-time", "2 שניות"], // √(2·19.6/9.8) = √4
  ["resistance-from-voltage-current", "24 אוהם"], // 12/0.5
  ["volume-from-density", "20 סמ״ק"], // 54/2.7
  ["solute-mass-for-solution", "5.85 גרם"], // 0.2·0.5·58.5
  ["concentration-grams-per-liter", "20 גרם לליטר"], // 5 g in 0.25 L
  ["map-scale-from-distances", "50,000"], // 200,000 cm / 4 cm
  ["longitude-time-difference", "180 דקות"], // (75 − 30)·4
  ["round-to-nearest", "350"], // 347 is nearer 350 than 340
  ["fence-posts", "6 עמודים"], // 20/4 = 5 gaps, 6 posts
];

// More independent cases for every tool.
const more: [slug: string, input: string, result: string][] = [
  ["rectangle-perimeter", "2.5,1.5", "8 ס״מ"],
  ["rectangle-perimeter", "10,10", "40 ס״מ"], // a square
  ["rectangle-perimeter", "0.3,0.2", "1 ס״מ"],
  ["rectangle-side-from-perimeter", "30,5", "10 ס״מ"],
  ["rectangle-side-from-perimeter", "20,5", "5 ס״מ"], // a square
  ["rectangle-side-from-perimeter", "9,2", "2.5 ס״מ"],
  ["supplementary-angle", "90", "90 מעלות"],
  ["supplementary-angle", "120", "60 מעלות"],
  ["supplementary-angle", "179.5", "0.5 מעלות"],
  ["isosceles-base-angle", "90", "45 מעלות"], // right isosceles triangle
  ["isosceles-base-angle", "60", "60 מעלות"], // equilateral
  ["isosceles-base-angle", "100", "40 מעלות"],
  ["isosceles-base-angle", "179", "0.5 מעלות"],
  ["circle-area-from-circumference", "6.283185307179586", "3.141593 סמ״ר"], // r = 1
  ["circle-area-from-circumference", "10", "7.957747 סמ״ר"], // 25/π
  ["circle-area-from-circumference", "62.83185307179586", "314.159265 סמ״ר"], // r = 10
  ["final-velocity", "20,-4,5", "0 מטר לשנייה"], // braking to a stop
  ["final-velocity", "0,9.8,3", "29.4 מטר לשנייה"], // free fall
  ["final-velocity", "5,-2,10", "‎-15 מטר לשנייה"], // he-IL marks a minus with LRM
  ["final-velocity", "7,0,100", "7 מטר לשנייה"], // constant velocity
  ["free-fall-time", "4.9", "1 שניות"],
  ["free-fall-time", "44.1", "3 שניות"],
  ["free-fall-time", "10", "1.428571 שניות"], // √(100/49) = 10/7
  ["free-fall-time", "0", "0 שניות"],
  ["resistance-from-voltage-current", "9,0.03", "300 אוהם"],
  ["resistance-from-voltage-current", "230,10", "23 אוהם"],
  ["resistance-from-voltage-current", "1.5,0.004", "375 אוהם"],
  ["resistance-from-voltage-current", "0,2", "0 אוהם"],
  ["volume-from-density", "100,1", "100 סמ״ק"], // water
  ["volume-from-density", "19.3,19.3", "1 סמ״ק"], // gold
  ["volume-from-density", "50,8", "6.25 סמ״ק"],
  ["volume-from-density", "0,7.9", "0 סמ״ק"],
  ["solute-mass-for-solution", "1,1,40", "40 גרם"], // 1 M NaOH
  ["solute-mass-for-solution", "0.1,0.25,180", "4.5 גרם"], // glucose
  ["solute-mass-for-solution", "0.5,2,98", "98 גרם"],
  ["solute-mass-for-solution", "0,1,58.5", "0 גרם"],
  ["concentration-grams-per-liter", "30,1000", "30 גרם לליטר"],
  ["concentration-grams-per-liter", "0.5,100", "5 גרם לליטר"],
  ["concentration-grams-per-liter", "1,3", "333.333333 גרם לליטר"],
  ["concentration-grams-per-liter", "0,50", "0 גרם לליטר"],
  ["map-scale-from-distances", "5,1", "20,000"],
  ["map-scale-from-distances", "2,50", "2,500,000"],
  ["map-scale-from-distances", "8,0.2", "2,500"],
  ["map-scale-from-distances", "1,0.01", "1,000"],
  ["longitude-time-difference", "0,-15", "‎-60 דקות"], // one hour west
  ["longitude-time-difference", "35,139.7", "418.8 דקות"], // 104.7°·4
  ["longitude-time-difference", "-120,120", "960 דקות"],
  ["longitude-time-difference", "180,-180", "‎-1,440 דקות"], // a full day
  ["longitude-time-difference", "10,10", "0 דקות"],
  ["round-to-nearest", "345,10", "350"], // exactly halfway rounds up
  ["round-to-nearest", "344,10", "340"],
  ["round-to-nearest", "1250,100", "1,300"],
  ["round-to-nearest", "1249,100", "1,200"],
  ["round-to-nearest", "7,10", "10"],
  ["round-to-nearest", "4,10", "0"],
  ["round-to-nearest", "4999,1000", "5,000"],
  ["round-to-nearest", "12,5", "10"],
  ["round-to-nearest", "13,5", "15"],
  ["round-to-nearest", "0,10", "0"],
  ["fence-posts", "1.2,0.4", "4 עמודים"], // 3 gaps despite floating-point division
  ["fence-posts", "10,10", "2 עמודים"],
  ["fence-posts", "100,2.5", "41 עמודים"],
];

it("adds fifteen new tools once each and keeps tool slugs unique", () => {
  expect(curriculumTools).toHaveLength(15);
  expect(curriculumTools.map((t) => t.slug)).toEqual(
    expected.map(([slug]) => slug),
  );
  expect(instruments).toHaveLength(254);
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const titles = instruments.map((t) => t.title);
  expect(new Set(titles).size).toBe(titles.length);
  for (const t of curriculumTools) {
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
  expect(() => run("rectangle-perimeter", "0,4")).toThrow();
  expect(() => run("rectangle-perimeter", "-7,4")).toThrow();
  expect(() => run("rectangle-perimeter", "7")).toThrow();
  expect(() => run("rectangle-side-from-perimeter", "22,11")).toThrow();
  expect(() => run("rectangle-side-from-perimeter", "22,12")).toThrow();
  expect(() => run("rectangle-side-from-perimeter", "0,4")).toThrow();
  expect(() => run("rectangle-side-from-perimeter", "22,0")).toThrow();
  expect(() => run("supplementary-angle", "180")).toThrow();
  expect(() => run("supplementary-angle", "200")).toThrow();
  expect(() => run("supplementary-angle", "0")).toThrow();
  expect(() => run("supplementary-angle", "-10")).toThrow();
  expect(() => run("isosceles-base-angle", "180")).toThrow();
  expect(() => run("isosceles-base-angle", "0")).toThrow();
  expect(() => run("isosceles-base-angle", "-20")).toThrow();
  expect(() => run("circle-area-from-circumference", "0")).toThrow();
  expect(() => run("circle-area-from-circumference", "-12")).toThrow();
  expect(() => run("final-velocity", "2,3,-4")).toThrow();
  expect(() => run("final-velocity", "2,x,4")).toThrow();
  expect(() => run("free-fall-time", "-5")).toThrow();
  expect(() => run("resistance-from-voltage-current", "12,0")).toThrow();
  expect(() => run("resistance-from-voltage-current", "-12,0.5")).toThrow();
  expect(() => run("resistance-from-voltage-current", "12,-0.5")).toThrow();
  expect(() => run("volume-from-density", "54,0")).toThrow();
  expect(() => run("volume-from-density", "-1,2.7")).toThrow();
  expect(() => run("solute-mass-for-solution", "0.2,0,58.5")).toThrow();
  expect(() => run("solute-mass-for-solution", "0.2,0.5,0")).toThrow();
  expect(() => run("solute-mass-for-solution", "-0.2,0.5,58.5")).toThrow();
  expect(() => run("concentration-grams-per-liter", "5,0")).toThrow();
  expect(() => run("concentration-grams-per-liter", "-5,250")).toThrow();
  expect(() => run("map-scale-from-distances", "0,2")).toThrow();
  expect(() => run("map-scale-from-distances", "4,0")).toThrow();
  expect(() => run("map-scale-from-distances", "-4,2")).toThrow();
  expect(() => run("longitude-time-difference", "181,0")).toThrow();
  expect(() => run("longitude-time-difference", "0,-200")).toThrow();
  expect(() => run("round-to-nearest", "3.5,10")).toThrow();
  expect(() => run("round-to-nearest", "-5,10")).toThrow();
  expect(() => run("round-to-nearest", "347,0")).toThrow();
  expect(() => run("round-to-nearest", "347,2.5")).toThrow();
  expect(() => run("fence-posts", "20,3")).toThrow(); // 20 is not a multiple of 3
  expect(() => run("fence-posts", "1,4")).toThrow(); // shorter than one gap
  expect(() => run("fence-posts", "20,0")).toThrow();
  expect(() => run("fence-posts", "0,4")).toThrow();
});

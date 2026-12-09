import { expect, it } from "vitest";
import { curriculumTools2 } from "../src/lib/learning/curriculum-tools-2";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";
import { PUBLIC_PATHS } from "../src/lib/public-site";

// Expected results for each documented example, computed independently.
const expected: [slug: string, result: string][] = [
  ["complementary-angle", "55 מעלות"], // 90 − 35
  ["triangle-exterior-angle", "110 מעלות"], // 50 + 60
  ["triangle-height-from-area", "6 ס״מ"], // 2·24/8
  ["scaled-figure-area", "108 סמ״ר"], // 12·3²
  ["speed-from-distance-time", "36 קמ״ש"], // 12 km in 1/3 h
  ["wave-speed", "343.2 מטר לשנייה"], // 440·0.78
  ["echo-distance", "343 מטרים"], // 343·2/2
  ["lever-balance-force", "50 ניוטון"], // 200·0.5/2
  ["moles-from-particles", "2 מול"], // 1.2044·10²⁴ / 6.022·10²³
  ["percent-yield", "85 %"], // 8.5/10
  ["element-mass-percent", "88.888889 %"], // 16/18 of water is oxygen
  ["natural-increase-rate", "15 לאלף תושבים"], // 135,000/9,000,000·1000
  ["map-area-real", "1.5 קמ״ר"], // 6 cm² · (0.5 km)²
  ["contour-map-gradient", "10 %"], // 100 m rise over 1,000 m
  ["whole-from-percent-part", "40"], // 12 is 30% of 40
];

// More independent cases for every tool.
const more: [slug: string, input: string, result: string][] = [
  ["complementary-angle", "45", "45 מעלות"],
  ["complementary-angle", "60", "30 מעלות"],
  ["complementary-angle", "89.5", "0.5 מעלות"],
  ["triangle-exterior-angle", "90,45", "135 מעלות"],
  ["triangle-exterior-angle", "1,1", "2 מעלות"],
  ["triangle-exterior-angle", "100,79.5", "179.5 מעלות"],
  ["triangle-height-from-area", "10,5", "4 ס״מ"],
  ["triangle-height-from-area", "7,7", "2 ס״מ"],
  ["triangle-height-from-area", "1,3", "0.666667 ס״מ"], // 2/3
  ["scaled-figure-area", "12,0.5", "3 סמ״ר"], // half the size, a quarter of the area
  ["scaled-figure-area", "5,1", "5 סמ״ר"],
  ["scaled-figure-area", "4,2.5", "25 סמ״ר"],
  ["scaled-figure-area", "18,10", "1,800 סמ״ר"],
  ["speed-from-distance-time", "100,60", "100 קמ״ש"],
  ["speed-from-distance-time", "5,30", "10 קמ״ש"],
  ["speed-from-distance-time", "42.195,120", "21.0975 קמ״ש"], // a marathon in 2 h
  ["speed-from-distance-time", "1,7", "8.571429 קמ״ש"], // 60/7
  ["speed-from-distance-time", "0,10", "0 קמ״ש"],
  ["wave-speed", "1000,0.343", "343 מטר לשנייה"],
  ["wave-speed", "2,1.5", "3 מטר לשנייה"],
  ["wave-speed", "0.5,4", "2 מטר לשנייה"],
  ["wave-speed", "3,0.1", "0.3 מטר לשנייה"],
  ["echo-distance", "1,1500", "750 מטרים"], // sonar in water
  ["echo-distance", "0.5,343", "85.75 מטרים"],
  ["echo-distance", "3,340", "510 מטרים"],
  ["lever-balance-force", "600,1,3", "200 ניוטון"],
  ["lever-balance-force", "300,2,1.5", "400 ניוטון"], // shorter arm needs more force
  ["lever-balance-force", "50,1,1", "50 ניוטון"],
  ["lever-balance-force", "10,1,3", "3.333333 ניוטון"],
  ["moles-from-particles", "6.022,23", "1 מול"],
  ["moles-from-particles", "3.011,22", "0.05 מול"],
  ["moles-from-particles", "1.8066,24", "3 מול"],
  ["moles-from-particles", "6.022,26", "1,000 מול"],
  ["moles-from-particles", "6.022,18", "0.00001 מול"],
  ["percent-yield", "10,10", "100 %"],
  ["percent-yield", "0,10", "0 %"],
  ["percent-yield", "3.2,4.8", "66.666667 %"],
  ["element-mass-percent", "1,2,18", "11.111111 %"], // hydrogen in water
  ["element-mass-percent", "12,1,44", "27.272727 %"], // carbon in CO₂
  ["element-mass-percent", "16,2,44", "72.727273 %"], // oxygen in CO₂
  ["element-mass-percent", "23,1,58.5", "39.316239 %"], // sodium in NaCl
  ["element-mass-percent", "16,2,32", "100 %"], // O₂ is all oxygen
  ["natural-increase-rate", "10,30,1000", "‎-20 לאלף תושבים"], // he-IL marks a minus with LRM
  ["natural-increase-rate", "12,4,1000", "8 לאלף תושבים"],
  ["natural-increase-rate", "1,0,3", "333.333333 לאלף תושבים"],
  ["natural-increase-rate", "0,0,5", "0 לאלף תושבים"],
  ["map-area-real", "1,100000", "1 קמ״ר"],
  ["map-area-real", "4,25000", "0.25 קמ״ר"],
  ["map-area-real", "2,1000000", "200 קמ״ר"],
  ["map-area-real", "10,10000", "0.1 קמ״ר"],
  ["contour-map-gradient", "1,10,1,1000", "100 %"], // 10 m up over 10 m
  ["contour-map-gradient", "5,20,4,25000", "10 %"],
  ["contour-map-gradient", "3,10,2,10000", "15 %"],
  ["contour-map-gradient", "0,10,3,25000", "0 %"], // both points on one contour
  ["whole-from-percent-part", "25,50", "50"],
  ["whole-from-percent-part", "60,120", "50"],
  ["whole-from-percent-part", "7,3", "233.333333"],
  ["whole-from-percent-part", "1,0.5", "200"],
  ["whole-from-percent-part", "0,10", "0"],
];

it("adds fifteen new tools once each and keeps tool slugs unique", () => {
  expect(curriculumTools2).toHaveLength(15);
  expect(curriculumTools2.map((t) => t.slug)).toEqual(
    expected.map(([slug]) => slug),
  );
  expect(instruments).toHaveLength(254);
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const titles = instruments.map((t) => t.title);
  expect(new Set(titles).size).toBe(titles.length);
  for (const t of curriculumTools2) {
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
  expect(() => run("complementary-angle", "90")).toThrow();
  expect(() => run("complementary-angle", "100")).toThrow();
  expect(() => run("complementary-angle", "0")).toThrow();
  expect(() => run("complementary-angle", "-5")).toThrow();
  expect(() => run("complementary-angle", "x")).toThrow();
  expect(() => run("triangle-exterior-angle", "100,80")).toThrow();
  expect(() => run("triangle-exterior-angle", "120,70")).toThrow();
  expect(() => run("triangle-exterior-angle", "0,50")).toThrow();
  expect(() => run("triangle-exterior-angle", "50,-1")).toThrow();
  expect(() => run("triangle-exterior-angle", "50")).toThrow();
  expect(() => run("triangle-height-from-area", "0,8")).toThrow();
  expect(() => run("triangle-height-from-area", "24,0")).toThrow();
  expect(() => run("triangle-height-from-area", "-24,8")).toThrow();
  expect(() => run("scaled-figure-area", "0,3")).toThrow();
  expect(() => run("scaled-figure-area", "12,0")).toThrow();
  expect(() => run("scaled-figure-area", "12,-2")).toThrow();
  expect(() => run("speed-from-distance-time", "12,0")).toThrow();
  expect(() => run("speed-from-distance-time", "-1,20")).toThrow();
  expect(() => run("speed-from-distance-time", "12,-20")).toThrow();
  expect(() => run("wave-speed", "0,0.78")).toThrow();
  expect(() => run("wave-speed", "440,0")).toThrow();
  expect(() => run("wave-speed", "-440,1")).toThrow();
  expect(() => run("echo-distance", "0,343")).toThrow();
  expect(() => run("echo-distance", "2,0")).toThrow();
  expect(() => run("echo-distance", "-2,343")).toThrow();
  expect(() => run("lever-balance-force", "0,0.5,2")).toThrow();
  expect(() => run("lever-balance-force", "200,0,2")).toThrow();
  expect(() => run("lever-balance-force", "200,0.5,0")).toThrow();
  expect(() => run("moles-from-particles", "0,24")).toThrow();
  expect(() => run("moles-from-particles", "1.2044,-1")).toThrow();
  expect(() => run("moles-from-particles", "1.2044,23.5")).toThrow();
  expect(() => run("moles-from-particles", "1,0")).toThrow(); // one particle is far below a micromole
  expect(() => run("moles-from-particles", "1,400")).toThrow(); // beyond the tool's range
  expect(() => run("percent-yield", "11,10")).toThrow();
  expect(() => run("percent-yield", "8.5,0")).toThrow();
  expect(() => run("percent-yield", "-1,10")).toThrow();
  expect(() => run("element-mass-percent", "16,0,18")).toThrow();
  expect(() => run("element-mass-percent", "16,1.5,18")).toThrow();
  expect(() => run("element-mass-percent", "16,2,18")).toThrow(); // 32 > 18
  expect(() => run("element-mass-percent", "0,1,18")).toThrow();
  expect(() => run("element-mass-percent", "16,1,0")).toThrow();
  expect(() => run("natural-increase-rate", "10,5,0")).toThrow();
  expect(() => run("natural-increase-rate", "10.5,5,100")).toThrow();
  expect(() => run("natural-increase-rate", "-1,0,100")).toThrow();
  expect(() => run("natural-increase-rate", "10,-1,100")).toThrow();
  expect(() => run("natural-increase-rate", "1,1,0.5")).toThrow();
  expect(() => run("map-area-real", "0,50000")).toThrow();
  expect(() => run("map-area-real", "6,0")).toThrow();
  expect(() => run("map-area-real", "-6,50000")).toThrow();
  expect(() => run("contour-map-gradient", "1.5,25,2,50000")).toThrow();
  expect(() => run("contour-map-gradient", "-1,25,2,50000")).toThrow();
  expect(() => run("contour-map-gradient", "4,0,2,50000")).toThrow();
  expect(() => run("contour-map-gradient", "4,25,0,50000")).toThrow();
  expect(() => run("contour-map-gradient", "4,25,2,0")).toThrow();
  expect(() => run("whole-from-percent-part", "12,0")).toThrow();
  expect(() => run("whole-from-percent-part", "-12,30")).toThrow();
  expect(() => run("whole-from-percent-part", "12,-30")).toThrow();
});

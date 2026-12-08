import { expect, it } from "vitest";
import { extraTools } from "../src/lib/learning/extra-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";

// Expected results for each documented example, worked out by hand.
const expected: [slug: string, result: string][] = [
  ["regular-polygon-area", "10.392305 יחידות שטח"], // 6·4/(4·tan 30°) = 6√3
  ["equilateral-triangle-area", "6.928203 יחידות שטח"], // √3/4·16 = 4√3
  ["radius-from-circumference", "7.002817 יחידות אורך"], // 44/(2π)
  ["triangle-area-sas", "12 יחידות שטח"], // ½·6·8·sin 30°
  ["law-of-cosines-side", "13 יחידות אורך"], // √(49 + 64 + 56)
  ["line-inclination-angle", "45 מעלות"], // arctan 1
  ["point-line-distance", "6.4 יחידות אורך"], // |3 + 3 + 2| / 1.25
  ["arith-common-difference", "4"], // (27 − 11)/(7 − 3)
  ["weight-from-mass", "490 ניוטון"], // 50·9.8
  ["buoyancy-force", "19.6 ניוטון"], // 1000·9.8·0.002
  ["vertical-throw-height", "10 מטרים"], // 196/19.6
  ["pendulum-period", "2.00709 שניות"], // 2π·√(1/9.8)
  ["mixing-temperature", "40 מעלות צלזיוס"], // (2·20 + 1·80)/3
  ["bits-for-values", "7 ביט"], // 2⁶ = 64 < 100 ≤ 128 = 2⁷
  ["tiles-needed", "53 אריחים"], // 120000/2500 = 48, ·1.1 = 52.8
];

// A second, independent case for every tool.
const more: [slug: string, input: string, result: string][] = [
  ["regular-polygon-area", "4,5", "25 יחידות שטח"], // square 5×5
  ["regular-polygon-area", "8,1", "4.828427 יחידות שטח"], // 2(1 + √2)
  ["equilateral-triangle-area", "10", "43.30127 יחידות שטח"], // 25√3
  ["radius-from-circumference", "100", "15.915494 יחידות אורך"], // 50/π
  ["triangle-area-sas", "5,5,90", "12.5 יחידות שטח"], // right triangle ½·5·5
  ["triangle-area-sas", "10,4,150", "10 יחידות שטח"], // sin 150° = ½
  ["law-of-cosines-side", "3,4,90", "5 יחידות אורך"], // Pythagoras
  ["law-of-cosines-side", "5,5,60", "5 יחידות אורך"], // equilateral
  ["line-inclination-angle", "-1", "135 מעלות"], // 180 − 45
  ["line-inclination-angle", "0", "0 מעלות"],
  ["point-line-distance", "0,3,5,-1", "4 יחידות אורך"], // line y = 3
  ["point-line-distance", "1,0,2,2", "0 יחידות אורך"], // the point lies on y = x
  ["arith-common-difference", "1,10,5,-2", "\u200e-3"], // (−2 − 10)/4; he-IL marks a minus with LRM
  ["arith-common-difference", "8,5,2,2", "0.5"], // (2 − 5)/(2 − 8)
  ["weight-from-mass", "50,1.62", "81 ניוטון"], // the same mass on the Moon
  ["buoyancy-force", "1025,10", "100.45 ניוטון"], // sea water, 0.01 m³
  ["buoyancy-force", "1000,0", "0 ניוטון"],
  ["vertical-throw-height", "7", "2.5 מטרים"], // 49/19.6
  ["pendulum-period", "2.45", "3.141593 שניות"], // 2π·√0.25 = π
  ["mixing-temperature", "0.5,10,1.5,90", "70 מעלות צלזיוס"], // (5 + 135)/2
  ["bits-for-values", "256", "8 ביט"],
  ["bits-for-values", "257", "9 ביט"],
  ["bits-for-values", "1", "0 ביט"],
  ["tiles-needed", "20,40,5", "132 אריחים"], // 125 · 1.05 = 131.25
  ["tiles-needed", "10,10,10", "1,100 אריחים"], // 1000 · 1.1 exactly, no extra tile
  ["tiles-needed", "0.01,50,0", "אריח אחד"], // a part of one tile is still one tile
];

it("adds fifteen new tools once each and keeps tool slugs unique", () => {
  expect(extraTools).toHaveLength(15);
  expect(extraTools.map((t) => t.slug)).toEqual(expected.map(([slug]) => slug));
  expect(instruments).toHaveLength(209);
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const titles = instruments.map((t) => t.title);
  expect(new Set(titles).size).toBe(titles.length);
  for (const t of extraTools) expect(instruments).toContain(t);
});

it.each(expected)("computes the documented example for %s", (slug, result) => {
  const t = findTool("tool-" + slug)!;
  expect(t).toBeTruthy();
  expect(evaluateTool(t, t.fields.map((f) => f[1]).join(","))).toBe(result);
});

it.each(more)("computes a second case for %s (%s)", (slug, input, result) => {
  expect(evaluateTool(findTool("tool-" + slug)!, input)).toBe(result);
});

it("rejects inputs outside each formula's domain", () => {
  const run = (slug: string, raw: string) =>
    evaluateTool(findTool("tool-" + slug)!, raw);
  expect(() => run("regular-polygon-area", "2,5")).toThrow();
  expect(() => run("regular-polygon-area", "6,-2")).toThrow();
  expect(() => run("equilateral-triangle-area", "0")).toThrow();
  expect(() => run("radius-from-circumference", "-44")).toThrow();
  expect(() => run("triangle-area-sas", "6,8,180")).toThrow();
  expect(() => run("triangle-area-sas", "6,8,0")).toThrow();
  expect(() => run("law-of-cosines-side", "3,4,200")).toThrow();
  expect(() => run("law-of-cosines-side", "-3,4,90")).toThrow();
  expect(() => run("arith-common-difference", "3,11,3,20")).toThrow();
  expect(() => run("arith-common-difference", "0,11,3,20")).toThrow();
  expect(() => run("weight-from-mass", "-5,9.8")).toThrow();
  expect(() => run("buoyancy-force", "1000,-2")).toThrow();
  expect(() => run("vertical-throw-height", "-14")).toThrow();
  expect(() => run("pendulum-period", "0")).toThrow();
  expect(() => run("mixing-temperature", "1,120,1,20")).toThrow();
  expect(() => run("mixing-temperature", "0,20,1,80")).toThrow();
  expect(() => run("bits-for-values", "0")).toThrow();
  expect(() => run("bits-for-values", "2.5")).toThrow();
  expect(() => run("tiles-needed", "12,0,10")).toThrow();
  expect(() => run("tiles-needed", "12,50,150")).toThrow();
  expect(() => run("tiles-needed", "-12,50,10")).toThrow();
});

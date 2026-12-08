import { expect, it } from "vitest";
import { everydayMathTools } from "../src/lib/learning/everyday-math-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";

// Expected results for each documented example, worked out by hand.
const expected: [slug: string, result: string][] = [
  ["parallelogram-area", "40 יחידות שטח"], // 8·5
  ["rhombus-area", "30 יחידות שטח"], // 6·10/2
  ["triangle-area", "42 יחידות שטח"], // 12·7/2
  ["cuboid-volume", "60 יחידות נפח"], // 5·4·3
  ["cuboid-surface", "94 יחידות שטח"], // 2(20+15+12)
  ["cylinder-surface", "150.796447 יחידות שטח"], // 2π·3·8 = 48π
  ["sphere-surface", "314.159265 יחידות שטח"], // 4π·25 = 100π
  ["pyramid-volume", "48 יחידות נפח"], // 36·4/3
  ["regular-polygon-angle", "135 מעלות"], // 6·180/8
  ["polygon-diagonals", "9 אלכסונים"], // 6·3/2
  ["arc-length", "12.566371 יחידות אורך"], // 2π·10·72/360 = 4π
  ["cube-edge", "5 יחידות אורך"], // ∛125
  ["cone-lateral-area", "47.12389 יחידות שטח"], // π·3·5 = 15π
  ["percent-of", "36"], // 15% of 240
  ["percent-part", "75 %"], // 18/24
  ["price-before-increase", "200 ₪"], // 236/1.18
  ["ratio-share", "45 לשותף הראשון"], // 120·3/8
  ["divisor-count", "9 מחלקים"], // 1,2,3,4,6,9,12,18,36
  ["digit-sum", "21"], // 4+7+2+8
  ["lcm-three", "60 דקות"], // lcm(4,6,10)
  ["smallest-prime-factor", "7"], // 91 = 7·13
  ["permutations", "60 סידורים"], // 5·4·3
  ["combinations", "120 צירופים"], // C(10,3)
  ["linear-equation", "7"], // (26−5)/3
  ["parabola-vertex-y", "3"], // 7 − 16/4
  ["geometric-sum", "189"], // 3(2⁶−1)
  ["doubling-growth", "8,000"], // 500·2⁴
  ["average-speed-legs", "75 קמ״ש"], // 100 km in 4/3 h
  ["newton-force", "3,000 ניוטון"], // 1200·2.5
  ["pressure", "20,000 פסקל"], // 600/0.03
  ["mechanical-work", "600 ג׳אול"], // 50·12
  ["free-fall", "44.1 מטר"], // 9.8·9/2
  ["resistors-parallel", "2 אוהם"], // 18/9
  ["heat-energy", "209,300 ג׳אול"], // 2·4186·25
  ["thunder-distance", "2.058 ק״מ"], // 6·343 m
  ["kmh-to-ms", "20 מטר לשנייה"], // 72/3.6
  ["fuel-economy", "15.384615 ק״מ לליטר"], // 100/6.5
  ["compound-interest", "12,166.529024 ₪"], // 10000·1.04⁵
  ["electricity-cost", "57.6 ₪"], // 90 kWh · 0.64
  ["vat-price", "295 ₪"], // 250·1.18
];

it("lists every new tool once and keeps tool slugs unique", () => {
  expect(everydayMathTools.map((t) => t.slug)).toEqual(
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
  expect(() => run("regular-polygon-angle", "2")).toThrow();
  expect(() => run("arc-length", "5,400")).toThrow();
  expect(() => run("permutations", "3,5")).toThrow();
  expect(() => run("combinations", "4,2.5")).toThrow();
  expect(() => run("linear-equation", "0,1,2")).toThrow();
  expect(() => run("parabola-vertex-y", "0,1,2")).toThrow();
  expect(() => run("smallest-prime-factor", "1")).toThrow();
  expect(() => run("electricity-cost", "100,25,1,1")).toThrow();
  expect(() => run("percent-part", "3,0")).toThrow();
  expect(run("smallest-prime-factor", "97")).toBe("97");
  expect(run("geometric-sum", "4,1,5")).toBe("20");
  expect(run("combinations", "6,6")).toBe("1 צירופים");
});

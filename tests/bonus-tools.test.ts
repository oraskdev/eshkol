import { expect, it } from "vitest";
import { bonusTools } from "../src/lib/learning/bonus-tools";
import {
  evaluateTool,
  findTool,
  instruments,
} from "../src/lib/learning/tool-catalog";

// Expected results for each documented example, computed independently.
const expected: [slug: string, result: string][] = [
  ["punnett-dominant-share", "75 %"], // Aa × Aa: 1 − ½·½
  ["microscope-real-size", "10 מיקרומטרים"], // 4 mm / (10·40) = 0.01 mm
  ["gas-volume-from-moles", "12.25 ליטרים"], // 0.5·24.5
  ["two-percent-changes", "‎-1 %"], // 1.1·0.9 − 1; he-IL marks a minus with LRM
  ["price-before-discount", "100 ₪"], // 80/0.8
  ["joint-work-time", "2 שעות"], // 3·6/(3 + 6)
  ["infinite-geometric-sum", "16"], // 8/(1 − 0.5)
  ["circle-radius-general-form", "4 יחידות אורך"], // √(4 + 9 + 3)
  ["angle-between-lines", "26.565051 מעלות"], // arctan(2/4)
  ["triangle-area-vertices", "9.5 יחידות שטח"], // ½·|−4 + 25 − 2|
  ["law-of-sines-side", "14.142136 יחידות אורך"], // 10·sin 45°/sin 30° = 10√2
  ["projectile-range", "20 מטרים"], // 196·sin 90°/9.8
  ["snell-refraction-angle", "19.471221 מעלות"], // arcsin(0.5/1.5)
  ["uniform-acceleration-displacement", "32 מטרים"], // 2·4 + ½·3·16
  ["spring-elastic-energy", "1 ג׳ול"], // ½·200·0.1²
];

// More independent cases for every tool.
const more: [slug: string, input: string, result: string][] = [
  ["punnett-dominant-share", "2,0", "100 %"], // AA × aa
  ["punnett-dominant-share", "1,0", "50 %"], // Aa × aa
  ["punnett-dominant-share", "0,0", "0 %"],
  ["microscope-real-size", "1.5,10,100", "1.5 מיקרומטרים"],
  ["microscope-real-size", "0.6,15,40", "1 מיקרומטרים"],
  ["gas-volume-from-moles", "2,22.4", "44.8 ליטרים"], // standard conditions
  ["gas-volume-from-moles", "0.1,24.5", "2.45 ליטרים"],
  ["two-percent-changes", "20,25", "50 %"], // 1.2·1.25 = 1.5
  ["two-percent-changes", "-50,100", "0 %"], // halved, then doubled
  ["two-percent-changes", "-20,-30", "‎-44 %"], // 0.8·0.7 = 0.56
  ["price-before-discount", "150,25", "200 ₪"],
  ["price-before-discount", "99.9,10", "111 ₪"],
  ["price-before-discount", "50,0", "50 ₪"],
  ["joint-work-time", "4,4", "2 שעות"],
  ["joint-work-time", "2,5", "1.428571 שעות"], // 10/7
  ["infinite-geometric-sum", "6,-0.5", "4"], // 6/1.5
  ["infinite-geometric-sum", "10,0.9", "100"],
  ["infinite-geometric-sum", "3,0", "3"],
  ["circle-radius-general-form", "0,0,-25", "5 יחידות אורך"], // x² + y² = 25
  ["circle-radius-general-form", "2,2,1", "1 יחידות אורך"], // (x + 1)² + (y + 1)² = 1
  ["angle-between-lines", "2,-0.5", "90 מעלות"], // m₁·m₂ = −1
  ["angle-between-lines", "2,0", "63.434949 מעלות"], // arctan 2
  ["angle-between-lines", "1,0", "45 מעלות"],
  ["triangle-area-vertices", "0,0,4,0,0,3", "6 יחידות שטח"], // right triangle 3-4-5
  ["triangle-area-vertices", "-2,-1,3,-1,0,4", "12.5 יחידות שטח"], // base 5, height 5
  ["law-of-sines-side", "10,30,90", "20 יחידות אורך"], // the hypotenuse
  ["law-of-sines-side", "7,60,60", "7 יחידות אורך"], // equal angles, equal sides
  ["projectile-range", "14,30", "17.320508 מטרים"], // 20·sin 60°
  ["projectile-range", "20,15", "20.408163 מטרים"], // 400·½/9.8
  ["projectile-range", "10,90", "0 מטרים"], // straight up lands where it started
  ["snell-refraction-angle", "1.33,30,1", "41.682325 מעלות"], // water to air
  ["snell-refraction-angle", "1,0,1.33", "0 מעלות"], // along the normal
  ["snell-refraction-angle", "1.5,40,1.5", "40 מעלות"], // same medium
  ["uniform-acceleration-displacement", "10,-2,3", "21 מטרים"], // 30 − 9
  ["uniform-acceleration-displacement", "0,9.8,2", "19.6 מטרים"], // free fall
  ["uniform-acceleration-displacement", "5,-2,10", "‎-50 מטרים"], // 50 − 100
  ["spring-elastic-energy", "500,4", "0.4 ג׳ול"], // ½·500·0.04²
  ["spring-elastic-energy", "80,25", "2.5 ג׳ול"], // ½·80·0.25²
];

it("adds fifteen new tools once each and keeps tool slugs unique", () => {
  expect(bonusTools).toHaveLength(15);
  expect(bonusTools.map((t) => t.slug)).toEqual(expected.map(([slug]) => slug));
  expect(instruments).toHaveLength(254);
  const slugs = instruments.map((t) => t.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
  const titles = instruments.map((t) => t.title);
  expect(new Set(titles).size).toBe(titles.length);
  for (const t of bonusTools) expect(instruments).toContain(t);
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
  expect(() => run("punnett-dominant-share", "3,1")).toThrow();
  expect(() => run("punnett-dominant-share", "1.5,1")).toThrow();
  expect(() => run("punnett-dominant-share", "-1,1")).toThrow();
  expect(() => run("microscope-real-size", "4,0,40")).toThrow();
  expect(() => run("microscope-real-size", "-4,10,40")).toThrow();
  expect(() => run("gas-volume-from-moles", "-1,24.5")).toThrow();
  expect(() => run("gas-volume-from-moles", "1,0")).toThrow();
  expect(() => run("two-percent-changes", "-120,10")).toThrow();
  expect(() => run("two-percent-changes", "10,-101")).toThrow();
  expect(() => run("price-before-discount", "80,100")).toThrow();
  expect(() => run("price-before-discount", "80,120")).toThrow();
  expect(() => run("price-before-discount", "-80,20")).toThrow();
  expect(() => run("joint-work-time", "0,6")).toThrow();
  expect(() => run("joint-work-time", "3,-6")).toThrow();
  expect(() => run("infinite-geometric-sum", "8,1")).toThrow();
  expect(() => run("infinite-geometric-sum", "8,-1")).toThrow();
  expect(() => run("infinite-geometric-sum", "8,2")).toThrow();
  expect(() => run("circle-radius-general-form", "0,0,0")).toThrow();
  expect(() => run("circle-radius-general-form", "2,2,5")).toThrow();
  expect(() => run("angle-between-lines", "2,2")).toThrow();
  expect(() => run("triangle-area-vertices", "0,0,1,1,2,2")).toThrow();
  expect(() => run("law-of-sines-side", "10,100,80")).toThrow();
  expect(() => run("law-of-sines-side", "10,0,45")).toThrow();
  expect(() => run("law-of-sines-side", "0,30,45")).toThrow();
  expect(() => run("projectile-range", "14,95")).toThrow();
  expect(() => run("projectile-range", "-14,45")).toThrow();
  expect(() => run("snell-refraction-angle", "1.5,60,1")).toThrow(); // total internal reflection
  expect(() => run("snell-refraction-angle", "1,90,1.5")).toThrow();
  expect(() => run("snell-refraction-angle", "0.5,30,1.5")).toThrow();
  expect(() => run("uniform-acceleration-displacement", "2,3,-4")).toThrow();
  expect(() => run("spring-elastic-energy", "0,10")).toThrow();
  expect(() => run("spring-elastic-energy", "200,-10")).toThrow();
});

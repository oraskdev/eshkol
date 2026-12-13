import { expect, it } from "vitest";
import { familyPath, familyStages, findFamilyStage } from "../src/lib/learning/family-stages";
import { findResource } from "../src/lib/learning/catalog";
import { PUBLIC_PATHS } from "../src/lib/public-site";
import { sitemapGroup } from "../src/lib/editorial/feeds";
import { readEditions } from "../scripts/editorial/editions";

it("keeps a unique parent destination, activity and reviewed feature for each intent", () => {
  const editions = new Map(readEditions().map(row => [row.slug, row.data]));
  expect(familyStages).toHaveLength(8);
  for (const key of ["label","title","intro","activity","edition","solution"] as const) {
    expect(new Set(familyStages.map(s => s[key])).size).toBe(8);
  }
  for (const stage of familyStages) {
    const path = familyPath(stage);
    expect(PUBLIC_PATHS.filter(x => x === path)).toHaveLength(1);
    expect(sitemapGroup(path)).toBe("parents");
    expect(findFamilyStage(stage.slug)).toBe(stage);
    expect(stage.title.startsWith(stage.label)).toBe(true);
    expect(new Set(stage.checks).size).toBe(4);
    const guide = editions.get(stage.edition);
    expect(guide?.sections.length).toBeGreaterThanOrEqual(4);
    expect(stage.lessons).toContain(guide?.resource);
    const bands = stage.lessons.map(slug => findResource(slug)!.band.replace(/׳$/, ""));
    if (stage.grade) expect(bands).toEqual(Array(2).fill(stage.label.slice(-2,-1)));
    else expect(bands).toEqual(({
      mishpahton: ["גן 2–3","גן 2–3"],
      "gan-prati": ["גן 3–4","גן 4–5"],
      "gan-trom-trom-hova": ["גן 3–4","גן 3–4"],
      "gan-trom-hova": ["גן 4–5","גן 4–5"],
      "gan-hova": ["גן 5–6","גן 5–6"],
    } as Record<string, string[]>)[stage.slug]);
  }
  expect(findFamilyStage("constructor")).toBeUndefined();
});

it("distinguishes nearby cohorts in news headlines", () => {
  const matched = (title: string) => familyStages.filter(s => s.news.test(title)).map(s => s.slug);
  expect(matched("היערכות לגן טרום טרום חובה")).toEqual(["gan-trom-trom-hova"]);
  expect(matched("תערוכה בגן טרום חובה")).toEqual(["gan-trom-hova"]);
  expect(matched("ספרי קריאה לכיתה ג׳")).toEqual(["kita-gimel"]);
  expect(matched("פעילות בכיתה גדולה")).toEqual([]);
  expect(matched("על הכיתה בבית הספר")).toEqual([]);
  expect(matched("מדריך לכיתה א׳")).toEqual(["kita-alef"]);
});

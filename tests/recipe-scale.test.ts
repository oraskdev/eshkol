import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { RecipeScale } from "../src/components/editorial/RecipeScale";
import { recipeScaleTitle } from "../src/lib/editorial/news-activities";
import { newsSkills } from "../src/lib/editorial/news-skills";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySkills, newsEditionReport } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const slug = "utah-sardinia-recipes";
const original = notices.find(n => n.slug === slug)!;
const skill = newsSkills.find(s => s.anchors.includes("recipe-scale"))!;
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("derives answers from the visible ingredient weights in %s", locale => {
  const html = renderToStaticMarkup(createElement(RecipeScale, {locale}));
  const weights = Array.from(html.matchAll(/<dd>(\d+) /g), m => Number(m[1]));
  expect(weights).toEqual([240,160,80]);
  const serving = weights.map(n => n / 4);
  const stock = [330,240,125];
  const possible = (n: number) => stock.every((amount,i) => amount >= serving[i]*n);
  const max = Math.min(...stock.map((n,i) => Math.floor(n/serving[i])));
  expect(possible(max)).toBe(true);
  expect(possible(max+1)).toBe(false);
  const expected = [serving[0], serving[1]*6, 180/serving[2], max];
  const keys = Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m => Number(m[1]));
  expect(keys).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), x => Number(x[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(keys[i]);
  });
  expect(skill.copy[locale][2]).toContain(String(90/3*5));
  expect(matchNews(original,locale,recipeScaleTitle[locale])?.slug).toBe(slug);
  expect(matchNews({...original,sections:[]},locale,recipeScaleTitle[locale])).toBeNull();
});

it("separates original counts from publication days, including older news and excluding corrections", async () => {
  const item = (key:string, day:number) => {
    const {title,intro,sections,resource} = notices.find(n=>n.slug===key)!;
    return {slug:key,title,intro,sections,resource,publishedAt:new Date(Date.UTC(2026,11,day,10)),
      status:"PUBLISHED",origin:"test",category:"education",channel:"news",evidence:[],version:"1"};
  };
  await prisma.publication.createMany({ data: [
    item(slug,25), item("utah-stream-cities",25), item("gardner-degree-share",25),
    item("maui-preschool-books",28), {...item("hilo-geography-boards",27),intro:"Correction"},
    item("washu-light-patterns",31), item("utah-two-guitars",26),
  ]});
  const {previous} = await newsEditionReport(new Date("2026-12-31T12:00:00Z"));
  const skills = weeklyActivitySkills(previous);
  expect(skills.find(s=>s.label===skill.copy.he[0])).toMatchObject({stories:1,dates:1});
  expect(skills.find(s=>s.label==="קריאת נתונים")).toMatchObject({stories:3,dates:2});
  expect(skills.reduce((n,s)=>n+s.stories,0)).toBe(4);
  const html = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain("כתבות 3 · ימי פרסום 2");
  expect(html).toContain("ללא תרגול מקושר השבוע");
  expect(html).not.toContain("Correction");
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:null}))).not.toContain("week-skill-coverage");
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:previous.filter(d=>!d.complete)}))).not.toContain("week-skill-coverage");
});

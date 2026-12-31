import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { StripScale } from "../src/components/editorial/StripScale";
import { stripScaleTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySkills, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="exeter-mistletoe-record-scale")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("checks strict lower bounds and scale changes from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(StripScale,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[4],[5],[148,150,151,160,200]]);
  const [[a],[b],lengths] = rows;
  const boundary = a * 30;
  const firstValid = Array.from({length: 200}, (_,i) => i).find(n => n/a > 30);
  const larger = lengths.filter(n => n/b > 30);
  expect(larger).toEqual([151,160,200]);
  const expected = [boundary, firstValid, larger.length, 160/b];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,stripScaleTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,stripScaleTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-27T22:45:33.965Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});
it("links weekly skill counts only to reviewed editions, with Jerusalem dates", async () => {
  const story = (slug: string) => {
    const {title, intro, sections, resource} = notices.find(n => n.slug === slug)!;
    return {slug, title, intro, sections, resource, publishedAt:new Date("2026-12-27T22:45:33.965Z"),
      status:"PUBLISHED", origin:"test", category:"education", channel:"news", evidence:[], version:"1"};
  };
  await prisma.publication.createMany({data:[
    story(original.slug), story("utah-sardinia-recipes"),
    {...story("gardner-degree-share"),intro:"Correction"},
    {...story("maui-preschool-books"),status:"DRAFT"},
  ]});
  const {previous} = await newsEditionReport(now);
  const data = weeklyActivitySkills(previous).find(skill => skill.stories === 2)!;
  expect(data.dates).toBe(1);
  expect(data.examples.map(example => example.date)).toEqual(["2026-12-28","2026-12-28"]);
  const html=renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain('href="/news/exeter-mistletoe-record-scale#strip-scale"');
  expect(html).toContain(stripScaleTitle.he);
  for (const locale of LOCALES) {
    const prefix = locale === "he" ? "" : "/" + locale;
    expect(html).toContain(`href="${prefix}/news/exeter-mistletoe-record-scale#strip-scale"`);
    expect(html).toContain(`href="${prefix}/news/utah-sardinia-recipes#recipe-scale"`);
    expect(html).toContain(stripScaleTitle[locale]);
  }
  expect(data.stories).toBe(2);
  expect(html).not.toContain("#degree-share");
  expect(html).not.toContain("#seed-story");
});

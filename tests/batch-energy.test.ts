import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { BatchEnergy } from "../src/components/editorial/BatchEnergy";
import { batchEnergyTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySources, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="washu-light-magnetism")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("checks startup and processing energy from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(BatchEnergy,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[12,5],[42,2],[6]]);
  const [[startA,rateA],[startB,rateB],[trial]] = rows;
  const energyA = (n:number) => startA + rateA * n;
  const energyB = (n:number) => startB + rateB * n;
  const lastQuestion = Array.from(html.matchAll(/<label[^>]*>(.*?)<select/g)).at(-1)![1];
  const batch = Number(lastQuestion.match(/\d+/)![0]);
  expect(batch).toBe(18);
  const sizes = Array.from({length:batch}, (_,i) => i + 1);
  const ties = sizes.filter(n => energyA(n) === energyB(n));
  expect(ties).toEqual([10]);
  expect(energyA(trial)).toBeLessThan(energyB(trial));
  const expected = [energyA(trial), energyB(trial), ties[0], energyA(batch) - energyB(batch)];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,batchEnergyTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,batchEnergyTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-29T00:12:23.645Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

it("counts complete originals per reviewed publisher and withholds unknown denominators", async () => {
  function article(slug:string) {
    const { title, intro, sections, resource, url } = notices.find(n => n.slug === slug)!;
    return {
      slug, title, intro, sections, resource, publishedAt:new Date("2026-12-29T10:00:00Z"),
      status:"PUBLISHED", origin:"test", category:"education", channel:"news", version:"1", evidence:[{url}],
    };
  }
  await prisma.publication.createMany({ data:[
    article("clemson-historian-flag"),
    article("clemson-internship-goal"),
    {...article("clemson-solar-commute"), evidence:[]},
    {...article("clemson-first-veterinary-term"), intro:"Correction"},
    {...article("utah-ski-steering"), evidence:[]},
    article(original.slug),
  ] });
  const { previous } = await newsEditionReport(now);
  expect(weeklyActivitySources(previous)).toMatchObject([
    {host:"news.clemson.edu", stories:1, complete:2},
    {host:null, stories:1, complete:null},
  ]);
  const report = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(report.match(/ללא תרגול מקושר 1 מתוך 2 · עם תרגול 1/g)).toHaveLength(1);
});

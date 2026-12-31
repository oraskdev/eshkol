import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { InternCount } from "../src/components/editorial/InternCount";
import { internCountTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySources, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="clemson-internship-goal")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("checks placements and distinct participants from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(InternCount,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[38],[32],[8]]);
  const [[fall],[spring],[both]] = rows;
  const fallOnly = fall - both, springOnly = spring - both;
  const unique = fallOnly + springOnly + both;
  const goal = Number(html.match(/<p>.*?(\d{2}).*?<\/p>/)![1]);
  expect(goal).toBe(65);
  const summer = Array.from(html.matchAll(/<label[^>]*>(.*?)<select/g)).at(-1)![1];
  const [joined, returning] = summer.match(/\d+/g)!.map(Number);
  expect([joined,returning]).toEqual([5,3]);
  const expected = [fallOnly + springOnly + 2 * both, unique, goal - unique, goal - unique - (joined - returning)];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,internCountTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,internCountTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-28T23:28:26.539Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

it("offers oldest-first internal story links per publisher, excluding linked, draft and corrected copies", async () => {
  function item(slug: string, day: number) {
    const { title, intro, sections, resource, url } = notices.find(n => n.slug === slug)!;
    return {
      slug, title, intro, sections, resource, publishedAt: new Date(Date.UTC(2026,11,day,22,30)),
      status: "PUBLISHED", origin: "test", category: "education", channel: "news", version: "1",
      evidence: [{url}],
    };
  }
  await prisma.publication.createMany({data:[
    item("utah-ski-steering",28),
    item("utah-two-guitars",26),
    item(original.slug,28),
    {...item("hilo-hawaiian-word",29),intro:"Correction"},
    {...item("meiji-cultural-return",29),status:"DRAFT"},
  ]});
  const { previous } = await newsEditionReport(now);
  const groups = weeklyActivitySources([...previous].reverse());
  expect(groups).toHaveLength(1);
  expect(groups[0]).toMatchObject({
    host:"attheu.utah.edu", stories:2, dates:2,
    articles:[
      {date:"2026-12-27",href:"/news/utah-two-guitars"},
      {date:"2026-12-29",href:"/news/utah-ski-steering"},
    ],
  });
  const report = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  const panel = report.split('id="week-activity-sources"')[1].split("</details>")[0];
  expect(Array.from(panel.matchAll(/<a href="([^"]+)"/g), m => m[1])).toEqual(groups[0].articles.map(a=>a.href));
  expect(panel).not.toContain("https://");
});

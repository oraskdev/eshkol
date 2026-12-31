import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { SeabedProfile } from "../src/components/editorial/SeabedProfile";
import { seabedProfileTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySources, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="boise-geology-mentoring")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("checks depth changes and interpolation from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(SeabedProfile,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[0,720],[3,840],[5,760]]);
  const [[x0,a],[x1,b],[x2,c]] = rows;
  const fraction = (4-x1)/(x2-x1);
  const expected = [b-a, b-c, (b-a)/(x1-x0), b*(1-fraction)+c*fraction];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,seabedProfileTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,seabedProfileTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-27T22:45:33.965Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

it("groups ready stories once per source with distinct Jerusalem dates and isolates unknown evidence", async () => {
  function article(slug: string, day: number, matched = true) {
    const { title, intro, sections, resource, url } = notices.find(n => n.slug === slug)!;
    return {
      slug, title, intro, sections, resource, publishedAt: new Date(Date.UTC(2026,11,day,10)),
      status: "PUBLISHED", origin: "test", category: "education", channel: "news", version: "1",
      evidence: [{url: matched ? url : "https://unreviewed.invalid/entry"}],
    };
  }
  await prisma.publication.createMany({data:[
    article(original.slug,27),
    article("utah-two-guitars",27),
    article("utah-ski-steering",27),
    article("clemson-historian-flag",28,false),
    article("hawaii-research-list",31),
    {...article("hilo-hawaiian-word",29),intro:"Correction"},
    {...article("meiji-cultural-return",29),status:"DRAFT"},
  ]});
  const { previous } = await newsEditionReport(now);
  expect(weeklyActivitySources(previous).map(({host,stories,dates}) => ({ host, stories, dates }))).toEqual([
    {host:"attheu.utah.edu", stories:2, dates:1},
    {host:null, stories:1, dates:1},
  ]);
  const html = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain('id="week-activity-sources"');
  expect(html).toContain("attheu.utah.edu");
  expect(html).toContain("ללא התאמה למקור שנבדק");
  expect(html).not.toContain("unreviewed.invalid");
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:null}))).not.toContain("week-activity-sources");
  expect(weeklyActivitySources([])).toEqual([]);
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { MonitorDays } from "../src/components/editorial/MonitorDays";
import { monitorDaysTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivitySkills, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="berkeley-oakland-air-grid")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("recomputes lengths and monitor totals from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(MonitorDays,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[30],[100,100],[450,3,4]]);
  const [[length],[stations,days],[distance,failed,missed]] = rows;
  const planned = stations * days;
  const received = (stations-failed)*days + failed*(days-missed);
  const expected = [distance / length, planned, planned - received, received];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,monitorDaysTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,monitorDaysTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-28T23:28:26.539Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});
it("links weekly skill counts only to reviewed editions, with Jerusalem dates", async () => {
  const story = (slug: string) => {
    const {title, intro, sections, resource} = notices.find(n => n.slug === slug)!;
    return {slug, title, intro, sections, resource, publishedAt:new Date("2026-12-28T23:28:26.539Z"),
      status:"PUBLISHED", origin:"test", category:"education", channel:"news", evidence:[], version:"1"};
  };
  await prisma.publication.createMany({data:[
    story(original.slug), story("utah-stream-cities"),
    {...story("gardner-degree-share"),intro:"Correction"},
    {...story("maui-preschool-books"),status:"DRAFT"},
  ]});
  const {previous} = await newsEditionReport(now);
  const data = weeklyActivitySkills(previous).find(skill => skill.stories === 2)!;
  expect(data.dates).toBe(1);
  expect(data.examples.map(example => example.date)).toEqual(["2026-12-29","2026-12-29"]);
  const html=renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain('href="/news/berkeley-oakland-air-grid#monitor-days"');
  expect(html).toContain(monitorDaysTitle.he);
  expect(html).toContain('href="/news/utah-stream-cities#stream-means"');
  expect(html).not.toContain("#degree-share");
  expect(html).not.toContain("#seed-story");
});

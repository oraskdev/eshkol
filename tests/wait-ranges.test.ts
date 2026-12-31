import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { WaitRanges } from "../src/components/editorial/WaitRanges";
import { waitRangesTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { weeklyActivityPriority, newsEditionReport, recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const original = notices.find(n=>n.slug==="uncg-document-wait")!;
const now = new Date("2026-12-31T12:00:00Z");
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("checks all endpoint pairs and both sample totals from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(WaitRanges,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[7,10],[1,3],[7,8,9,10,1,2,2,3]]);
  const [before,after,days] = rows;
  const gaps = before.flatMap(old => after.map(next => old-next));
  const difference = (extra:number) => days.slice(0,4).reduce((total,n,i)=>total+n-days[i+4]-extra,0);
  const expected = [Math.min(...gaps), Math.max(...gaps), difference(0), difference(2)];
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,waitRangesTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,waitRangesTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-28T23:28:26.539Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

it("ranks dates by the largest backlog, breaking ties by age without reordering the report", () => {
  const day = (date:string,n:number) => ({date,unlinked:Array.from({length:n},(_,i)=>({title:String(i),href:"/news/"+i}))});
  const days = [day("2026-12-29",3),day("2026-12-28",0),day("2026-12-26",3),day("2026-12-25",1)];
  expect(weeklyActivityPriority(days)).toEqual({date:"2026-12-26",count:3,tied:2,daysWithGaps:3});
  expect(days[0].date).toBe("2026-12-29");
  expect(weeklyActivityPriority([days[1]])).toBeNull();
});

it("links to ready work, excluding incomplete editions, corrections, current day and linked activities", async () => {
  function paper(slug:string,day:number) {
    const {title,intro,sections,resource}=notices.find(n=>n.slug===slug)!;
    return {slug,title,intro,sections,resource,publishedAt:new Date(Date.UTC(2026,11,day,9)),
      status:"PUBLISHED",origin:"test",category:"education",channel:"news",evidence:[],version:"1"};
  }
  await prisma.publication.createMany({data:[
    paper(original.slug,29),paper("utah-two-guitars",28),paper("meiji-cultural-return",28),
    {...paper("utah-ski-steering",29),intro:"Correction"},paper("hawaii-research-list",31),
  ]});
  const {previous}=await newsEditionReport(now);
  expect(weeklyActivityPriority(previous)).toEqual({date:"2026-12-28",count:2,daysWithGaps:1,tied:1});
  const html=renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain('href="#activity-gap-2026-12-28"');
  expect(html).toContain('id="activity-gap-2026-12-28"');
  expect(html).not.toContain('activity-gap-2026-12-29');
  expect(html).not.toContain('Correction');
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:null}))).not.toContain('activity-gap-');
});

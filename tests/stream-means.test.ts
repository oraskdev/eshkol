import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { StreamMeans } from "../src/components/editorial/StreamMeans";
import { streamMeansTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("utah-stream-cities", 2);

it.each(LOCALES)("computes signed differences and both means independently in %s", locale => {
  const html = renderToStaticMarkup(createElement(StreamMeans, {locale}));
  expect(html).toContain(streamMeansTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  const readings = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)?.map(Number));
  expect(readings.slice(0,2)).toEqual([[8,4],[2,6]]);
  const [a,b] = readings as number[][];
  const older = (a[1] + b[1]) / 2;
  const newer = (a[0] + b[0]) / 2;
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => Number(m[1].replace("−", "-"))))
    .toEqual([a[1]-a[0], b[1]-b[0], older, older-newer]);
  expect(matchNews(row, locale, streamMeansTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row, sections: []}, locale, streamMeansTitle[locale])).toBeNull();
  const data = recentEditions(now,[row]);
  expect(data.leavingActivities.find(x=>x.locale===locale)?.href).toBe(localePath(locale,"/news/"+row.slug)+"#stream-means");
});

it("counts skill coverage once per reviewed story and distinguishes expiry from holds", () => {
  const other = paper("hawaii-agriculture-grants", 48);
  const tied = paper(row.slug, 48);
  const data = recentEditions(now,[other,tied]);
  expect(data.skills.filter(x => x.stories)).toHaveLength(2);
  expect(data.skills.filter(x => x.stories).every(x => x.stories === 1 && x.remaining === 0 && x.expiring === 1)).toBe(true);
  const later = recentEditions(now,[row,other]);
  expect(later.skills.find(x=>x.label==="קריאת נתונים")).toMatchObject({stories:1,expiring:0,remaining:1});
  const held = recentEditions(now,[{...row, sections: []},paper(other.slug,48.01)]);
  expect(held.skills.every(x=>x.stories===0)).toBe(true);
  expect(held.awaitingEditions).toBe(1);
  expect(renderToStaticMarkup(createElement(RecentEditions,{data}))).toContain("recent-activity-skills");
  expect(renderToStaticMarkup(createElement(RecentEditions,{data:null}))).not.toContain("recent-activity-skills");
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { SeedStory } from "../src/components/editorial/SeedStory";
import { seedStoryTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("maui-preschool-books", 2);

it.each(LOCALES)("orders the illustrated stages and counts visible leaves in %s", locale => {
  const html = renderToStaticMarkup(createElement(SeedStory, {locale}));
  expect(html).toContain(seedStoryTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  const images = [...html.matchAll(/<dd>(<svg.*?<\/svg>)([^<]+)<\/dd>/g)];
  expect(images).toHaveLength(3);
  const seed = images.findIndex(m => m[1].includes('data-part="seed"') && !m[1].includes('data-part="root"'));
  const root = images.findIndex(m => m[1].includes('data-part="root"'));
  const plant = images.findIndex(m => m[1].includes('data-part="leaf"'));
  expect([seed,root,plant].sort()).toEqual([0,1,2]);
  const leaves = images[plant][1].match(/data-part="leaf"/g)!.length;
  expect(leaves).toBe(2);
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => Number(m[1])))
    .toEqual([seed+1,root+1,plant+1,leaves]);
  expect(matchNews(row,locale,seedStoryTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row,sections:[]},locale,seedStoryTitle[locale])).toBeNull();
  expect(recentEditions(now,[row]).leavingActivities.find(x=>x.locale===locale)?.href)
    .toBe(localePath(locale,"/news/"+row.slug)+"#seed-story");
});

it("orders publisher deadlines, counts urgent originals once and omits held, unmatched and covered stories", () => {
  const verified = (slug: string, hours: number) => {
    const story = paper(slug,hours);
    return {...story, evidence: [{url:story.url}]};
  };
  const first = verified("hilo-hawaiian-word",48);
  const second = verified("utah-two-guitars",42);
  const data = recentEditions(now,[
    verified("utah-sardinia-recipes",41),second,verified("meiji-cultural-return",44),first,
    verified("utah-stream-cities",47),verified("maui-preschool-books",47),verified("hawaii-research-list",48),
    {...verified("utah-ski-steering",47),sections:[]},
    paper("utah-sardinia-recipes",48),
  ]);
  expect(data.sourceDeadlines.map(x=>[x.host,x.next.href,x.dueSoon])).toEqual([
    ["www.hawaii.edu","/news/"+first.slug,2],
    ["attheu.utah.edu","/news/"+second.slug,1],
  ]);
  expect(data.sourceDeadlines[0].next.expires).toBe(now.toISOString());
  expect(data.awaitingEditions).toBe(1);
  expect(data.candidates).toHaveLength(3);
  const view = (value: typeof data | null) => renderToStaticMarkup(createElement(RecentEditions,{data:value}));
  expect(view(data)).toContain("activity-deadlines");
  expect(view(null)).not.toContain("activity-deadlines");
  expect(view(recentEditions(now,[row]))).not.toContain("activity-deadlines");
});

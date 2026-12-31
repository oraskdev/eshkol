import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, afterAll, beforeEach } from "vitest";
import { MapLayers } from "../src/components/editorial/MapLayers";
import { mapLayersTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions, newsEditionReport } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { ActivityWeek } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";
import { prisma, resetDb } from "./helpers";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("hilo-geography-boards", 2);

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

it.each(LOCALES)("matches the accessible descriptions, fixed grids and worked answers in %s", locale => {
  const html = renderToStaticMarkup(createElement(MapLayers, {locale}));
  expect(html).toContain(mapLayersTitle[locale]);
  const plots = Array.from(html.matchAll(/<dd><svg.*?>(.*?)<\/svg>(.*?)<\/dd>/g), ([,svg,description]) => {
    const cells = Array.from(svg.matchAll(/<g transform="translate\((\d+) (\d+)\)">(.*?)<\/g>/g));
    expect(cells).toHaveLength(9);
    const marked = cells.flatMap(([,x,y,cell], index) => {
      expect([Number(x),Number(y)]).toEqual([18 + 33*(index%3),18 + 33*Math.floor(index/3)]);
      expect(cell).toContain(">"+(index+1)+"</text>");
      return cell.includes("<circle") ? [index+1] : [];
    });
    expect(description.match(/\d+/g)?.map(Number)).toEqual(marked);
    return marked;
  });
  expect(plots).toEqual([[1,2,5,7],[2,3,5,7,9],[3,5,6,7,9]]);
  const [a,b,c] = plots;
  const added = c.filter(p => !a.includes(p) && !b.includes(p));
  expect(added).toHaveLength(1);
  const common = a.filter(p => b.includes(p) && c.includes(p));
  const changed = [...new Set([...a,...c])].filter(p => a.includes(p) !== c.includes(p));
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g),m => Number(m[1])))
    .toEqual([a.length,added[0],common.length,changed.length]);
  expect(matchNews(row,locale,mapLayersTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row,sections:[]},locale,mapLayersTitle[locale])).toBeNull();
  expect(recentEditions(now,[row]).leavingActivities.find(x=>x.locale===locale)?.href)
    .toBe(localePath(locale,"/news/"+row.slug)+"#map-layers");
});

it("counts reviewed originals outside the rolling window and separates quiet, held and unavailable days", async () => {
  const story = (slug: string) => {
    const { title, intro, sections, resource } = notices.find(n => n.slug === slug)!;
    return { slug, title, intro, sections, resource, publishedAt:new Date("2026-12-23T22:00Z"),
      status:"PUBLISHED", origin:"test", category:"education", channel:"news", evidence:[], version:"1" };
  };
  await prisma.publication.createMany({data:[
    story(row.slug), story("utah-two-guitars"), {...story("maui-preschool-books"),intro:"Correction"},
    {...story("utah-ski-steering"),publishedAt:now},
    {...story("utah-sardinia-recipes"),publishedAt:new Date("2026-12-23T21:59:59Z")},
    {...story("meiji-cultural-return"),status:"DRAFT"},
  ]});
  const { previous } = await newsEditionReport(now);
  expect(previous).toHaveLength(7);
  expect(previous.slice(0,6).every(day=>!day.published)).toBe(true);
  expect(previous[6]).toMatchObject({date:"2026-12-24",published:3,complete:2,linked:1,
    unlinked:[{href:"/news/utah-two-guitars"}]});
  const html = renderToStaticMarkup(createElement(ActivityWeek,{days:previous}));
  expect(html).toContain("עם תרגול מקושר 1 מתוך 2");
  expect(html.match(/לא פורסמו כתבות/g)).toHaveLength(6);
  expect(html.match(/href="[^"]+"/g)).toEqual([
    'href="#activity-gap-2026-12-24"',
    'href="/news/utah-two-guitars"', // Publisher group, also available below by date.
    ...LOCALES.map(locale => 'href="' + localePath(locale, "/news/hilo-geography-boards") + '#map-layers"'),
    'href="/news/utah-two-guitars"',
  ]);
  expect(renderToStaticMarkup(createElement(ActivityWeek,{days:null}))).toContain('role="status"');
});

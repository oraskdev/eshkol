import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { DegreeShare } from "../src/components/editorial/DegreeShare";
import { degreeShareTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("gardner-degree-share", 2);

it.each(LOCALES)("computes counts, shares and percentage points independently in %s", locale => {
  const html = renderToStaticMarkup(createElement(DegreeShare, {locale}));
  expect(html).toContain(degreeShareTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  const readings = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)?.map(Number));
  expect(readings.slice(0,2)).toEqual([[120,48],[180,54]]);
  const [a,b] = readings as number[][];
  const shareA = 100 * a[1] / a[0];
  const shareB = 100 * b[1] / b[0];
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => Number(m[1].replace("−", "-"))))
    .toEqual([b[1]-a[1], shareA, shareB, shareA-shareB]);
  expect(matchNews(row, locale, degreeShareTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row, sections: []}, locale, degreeShareTitle[locale])).toBeNull();
  const data = recentEditions(now,[row]);
  expect(data.leavingActivities.find(x=>x.locale===locale)?.href).toBe(localePath(locale,"/news/"+row.slug)+"#degree-share");
});

it("splits source gaps by correction state without exposing evidence or inflating counts", () => {
  const verified = (story: typeof row) => ({ ...story, evidence: [{url: story.url}] });
  const second = paper("utah-two-guitars", 48);
  const other = paper("maui-preschool-books", 5);
  const data = recentEditions(now, [
    verified(row), verified(second), verified({...other, sections: []}),
    {...paper("meiji-cultural-return", 3), evidence: [{url:"https://private.invalid/notes"}]},
    verified(paper("hilo-geography-boards", 48.01)), verified(paper("utah-ski-steering", -1)),
  ]);
  expect(data.stories).toBe(4);
  expect(data.bySource).toHaveLength(3);
  expect(data.bySource).toEqual(expect.arrayContaining([
    {host:"attheu.utah.edu", reviewed:1, ready:1, held:0},
    {host:"www.hawaii.edu", reviewed:0, ready:0, held:1},
    {host:null, reviewed:0, ready:1, held:0},
  ]));
  expect(data.bySource.reduce((n,x)=>n+x.ready,0)).toBe(data.candidates.length);
  expect(data.bySource.reduce((n,x)=>n+x.held,0)).toBe(data.awaitingEditions);
  const html = renderToStaticMarkup(createElement(RecentEditions,{data}));
  expect(html).toContain("activity-sources");
  expect(html).not.toContain("private.invalid");
  expect(renderToStaticMarkup(createElement(RecentEditions,{data:null}))).not.toContain("activity-sources");
  expect(recentEditions(now,[]).bySource).toEqual([]);
});

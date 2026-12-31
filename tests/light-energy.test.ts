import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LightEnergy } from "../src/components/editorial/LightEnergy";
import { lightEnergyTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("washu-light-patterns", 2);

it.each(LOCALES)("checks power, accepted patterns and equal-output savings from the %s records", locale => {
  const html = renderToStaticMarkup(createElement(LightEnergy, {locale}));
  expect(html).toContain(lightEnergyTitle[locale]);
  const [a,b,c] = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect([a,b,c]).toEqual([[24,4,80,100],[27,3,90,120],[27,3,108,120]]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  expect(html).toContain("540");
  expect(540 % b[2]).toBe(0);
  expect(540 % c[2]).toBe(0);
  const savings = (540 / b[2]) * b[0] - (540 / c[2]) * c[0];
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => Number(m[1])))
    .toEqual([a[0]/a[1], b[2]/b[1], 100*c[2]/c[3], savings]);
  expect(matchNews(row,locale,lightEnergyTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row,sections:[]},locale,lightEnergyTitle[locale])).toBeNull();
  expect(recentEditions(now,[row]).leavingActivities.find(x => x.locale === locale)?.href)
    .toBe(localePath(locale,"/news/"+row.slug)+"#light-energy");
});

it("separates corrected stories from new translation work and links only to originals", () => {
  const changed = {...paper("washu-light-patterns",48), sections:[], evidence:[{url:"https://private.invalid/"}]};
  const fresh = {...paper("utah-ski-steering",12), slug:"local-original"};
  const data = recentEditions(now,[fresh, changed, paper("utah-stream-cities",8),
    {...fresh, slug:"expired", publishedAt:new Date(+now-48*3600000-1)}]);
  expect(data.awaitingEditions).toBe(2);
  expect(data.editionHolds).toEqual([
    {href:"/news/washu-light-patterns", title:changed.title, missing:LOCALES.filter(l=>l!=="he"),
      expires:now.toISOString(), needsReview:true},
    {href:"/news/local-original", title:fresh.title, missing:LOCALES.filter(l=>l!=="he"),
      expires:new Date(+now+36*3600000).toISOString(), needsReview:false},
  ]);
  expect(data.candidates).toHaveLength(0);
  const view = (value: typeof data | null) => renderToStaticMarkup(createElement(RecentEditions,{data:value}));
  const html = view(data);
  expect(html).toContain("recent-edition-holds");
  expect(html).toContain("בדקו מחדש");
  expect(html).toContain("השלימו תרגומים");
  expect(html).not.toContain("private.invalid");
  expect(html).not.toContain("/en/news/local-original");
  expect(view(null)).not.toContain("recent-edition-holds");
  expect(view(recentEditions(now,[row]))).not.toContain("recent-edition-holds");
});

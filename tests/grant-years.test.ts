import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { GrantYears } from "../src/components/editorial/GrantYears";
import { grantYearsTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("hawaii-agriculture-grants", 2);

it.each(LOCALES)("checks annual grants, balance and revised spending in %s", locale => {
  const html = renderToStaticMarkup(createElement(GrantYears, {locale}));
  expect(html).toContain(grantYearsTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  const herb = 36 / 3, veg = 40 / 4;
  const balance = 36 + 40 - 2 * (herb + veg);
  const revised = (40 - 16) / 3;
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => Number(m[1]))).toEqual([
    herb, herb - veg, balance, revised,
  ]);
  expect(matchNews(row,locale,grantYearsTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row, sections: []},locale,grantYearsTitle[locale])).toBeNull();
  const data = recentEditions(now,[row]);
  expect(data.leavingActivities.find(x=>x.locale===locale)?.href).toBe(localePath(locale,"/news/"+row.slug)+"#grant-years");
  expect(data.candidates).toEqual([]);
});

it("flags only ready stories with six hours or less left, including the exact boundary", () => {
  const urgent = paper("hilo-hawaiian-word", 42);
  const later = paper("utah-enamel-sample", 41.99);
  const held = {...paper("clemson-historian-flag", 46), title: "Corrected"};
  const data = recentEditions(now, [later, urgent, held, paper(row.slug, 47)]);
  expect(data.candidates.map(r => r.withinSixHours)).toEqual([true, false]);
  expect(data.dueSoon).toBe(1);
  expect(data.awaitingEditions).toBe(1);
  const html = renderToStaticMarkup(createElement(RecentEditions, {data}));
  expect(html.match(/עד שש שעות במפת החדשות/g)).toHaveLength(1);
  // A held original belongs only in the restricted translation review list.
  const review = html.match(/<details id="recent-edition-holds">[\s\S]*?<\/details>/)?.[0];
  expect(review).toContain('href="/news/' + held.slug + '"');
  expect(review).toContain(held.title);
  const outsideReview = html.replace(review!, "");
  expect(outsideReview).not.toContain(held.title);
  expect(outsideReview).not.toContain(held.slug);
  expect(recentEditions(now, [paper(urgent.slug, 48.01), row]).dueSoon).toBe(0);
  expect(renderToStaticMarkup(createElement(RecentEditions, {data: null}))).not.toContain("שש שעות");
});

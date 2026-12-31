import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { FollowUp } from "../src/components/editorial/FollowUp";
import { followUpTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("manoa-followup-student-study", 2);

it.each(LOCALES)("checks both denominators and bounds in %s", locale => {
  const html = renderToStaticMarkup(createElement(FollowUp, {locale}));
  expect(html).toContain(followUpTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  const replies = 24 + 6, visitors = 18 + 2, unreported = 40 - replies;
  expect(Array.from(html.matchAll(/<strong dir="ltr">([^<]+)<\/strong>/g), m => m[1])).toEqual([
    (100 * 24 / 40) + "%", (100 * 18 / 24) + "%", visitors + "/" + replies,
    visitors + "–" + (visitors + unreported),
  ]);
  expect(matchNews(row,locale,followUpTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row, sections: []},locale,followUpTitle[locale])).toBeNull();
  const data = recentEditions(now,[row]);
  expect(data.leavingActivities.find(x=>x.locale===locale)?.href).toBe(localePath(locale,"/news/"+row.slug)+"#follow-up");
  expect(data.candidates).toEqual([]);
});

it("lists complete stories without an activity once in expiry order and separates holds", () => {
  const first = paper("hilo-hawaiian-word",48);
  const second = paper("utah-enamel-sample",10);
  const held = {...row, title:"Updated source"};
  const data = recentEditions(now,[second,held,first,paper("hawaii-agriculture-grants",49),
    paper("clemson-historian-flag",-1),{...row,channel:"magazine"}]);
  expect(data.candidates.map(r=>r.href)).toEqual(["/news/"+first.slug,"/news/"+second.slug]);
  expect(data.candidates[0].expires).toBe(now.toISOString());
  expect(data.awaitingEditions).toBe(1);
  const html = renderToStaticMarkup(createElement(RecentEditions,{data}));
  expect(html).toContain(first.title);
  // A held original belongs only in the restricted translation review list.
  const review = html.match(/<details id="recent-edition-holds">[\s\S]*?<\/details>/)?.[0];
  expect(review).toContain('href="/news/' + held.slug + '"');
  expect(review).toContain(held.title);
  const outsideReview = html.replace(review!, "");
  expect(outsideReview).not.toContain(held.title);
  expect(outsideReview).not.toContain(held.slug);
  expect(recentEditions(now,[])).toMatchObject({candidates:[],awaitingEditions:0});
  expect(renderToStaticMarkup(createElement(RecentEditions,{data:null}))).not.toContain("activity-candidates");
});

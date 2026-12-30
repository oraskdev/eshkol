import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ArchiveEvidence } from "../src/components/editorial/ArchiveEvidence";
import { archiveEvidenceTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { RecentEditions } from "../src/app/(national)/admin/growth/NewsWindow";
import notices from "../content/news/education-notices.json";

const now = new Date("2026-12-31T12:00:00Z");
const paper = (slug: string, hours: number) => ({
  ...notices.find(n => n.slug === slug)!, channel: "news", publishedAt: new Date(+now - hours * 3600000),
});
const row = paper("colby-senate-archive", 2);
const older = paper("berkeley-virtual-city-route", 44);

it.each(LOCALES)("offers the four evidence questions with a reviewed source in %s", locale => {
  const html = renderToStaticMarkup(createElement(ArchiveEvidence,{locale}));
  expect(html).toContain(archiveEvidenceTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(4);
  expect(html.match(/<dd>/g)).toHaveLength(3);
  expect(html.match(/<li>/g)).toHaveLength(4);
  expect(matchNews(row, locale, archiveEvidenceTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({...row, sections: []}, locale, archiveEvidenceTitle[locale])).toBeNull();
  const data = recentEditions(now,[row, older]);
  const href = localePath(locale,"/news/colby-senate-archive")+"#archive-evidence";
  expect(data.laterActivities.find(item => item.locale===locale)?.href).toBe(href);
  expect(renderToStaticMarkup(createElement(RecentEditions,{data}))).toContain(href);
});

it("separates tied expirations and removes held and out-of-window links", () => {
  const both = recentEditions(now,[older,{...row,publishedAt:older.publishedAt}]);
  expect(both.leavingActivities).toHaveLength(8);
  expect(both.laterActivities).toEqual([]);
  const data = recentEditions(now,[older,row]);
  expect(data.leavingActivities).toHaveLength(4);
  expect(data.laterActivities).toHaveLength(4);
  expect(new Set([...data.leavingActivities,...data.laterActivities].map(x=>x.href)).size).toBe(8);
  for (const invalid of [{...row, title:"Correction"},{...row,channel:"magazine"},paper(row.slug,49),paper(row.slug,-1)]) {
    const held = recentEditions(now,[older,invalid]);
    expect(held.laterActivities).toEqual([]);
    expect(held.leavingActivities.every(x=>x.href.endsWith("#bridge-route"))).toBe(true);
  }
  expect(recentEditions(now,[]).laterActivities).toEqual([]);
});

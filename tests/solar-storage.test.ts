import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { SolarStorage, solarBalance } from "../src/components/editorial/SolarStorage";
import { solarStorageTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import { GradeResponses } from "../src/app/(national)/admin/growth/GradeSubmissions";
import { gradeCollections, catalogAck, newsReceipts } from "../src/lib/growth/news-catalog-receipts";
import notices from "../content/news/education-notices.json";

vi.mock("server-only", () => ({}));
const original = notices.find(n => n.slug === "clemson-solar-commute")!;
const now = new Date("2026-12-31T12:00:00Z");
const row = { ...original, channel: "news", publishedAt: new Date(+now - 47 * 3600_000) };

it("conserves both days’ energy with an empty, partial or full battery", () => {
  for (let capacity = 0; capacity <= 4; capacity++) {
    for (let sun = 0; sun <= 10; sun++) {
      const r = solarBalance(capacity, sun);
      expect(6 + r.stored + r.lost).toBe(8);
      expect(r.stored).toBeLessThanOrEqual(capacity);
      expect(r.lost).toBe(Math.max(0, 2 - capacity));
      expect(r.used).toBeLessThanOrEqual(r.stored);
      expect(Math.min(7, sun) + r.used + r.grid).toBe(7);
      expect(r.grid).toBe(Math.max(0, 7 - sun - r.stored));
      expect(Object.values(r).every(n => n >= 0)).toBe(true);
    }
  }
  expect(solarBalance(2, 4)).toEqual({ stored: 2, lost: 0, used: 2, grid: 1 });
  expect(solarBalance(0, 6).grid).toBe(1);
  expect(solarBalance(1, 6).grid).toBe(0);
});

it.each(LOCALES)("links the reviewed solar model in %s and removes it on correction", locale => {
  const html = renderToStaticMarkup(createElement(SolarStorage, { locale }));
  expect(html).toContain(solarStorageTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(2);
  expect(html).toMatch(/<strong>[^<]+<bdi>1<\/bdi>/);
  expect(html).toMatch(/<summary>.*6.*<\/summary><p>.*7/);
  expect(matchNews(row, locale, solarStorageTitle[locale])?.slug).toBe(row.slug);
  const links = recentEditions(now, [row]).leavingActivities;
  expect(links.find(link => link.locale === locale)?.href).toBe(localePath(locale, "/news/" + row.slug) + "#solar-storage");
  expect(recentEditions(now, [{...row, sections: []}]).leavingActivities).toEqual([]);
});

it("distinguishes unavailable, absent, stale, pending and accepted grade responses", () => {
  const render = (rows: ReturnType<typeof newsReceipts>["grades"] | null) =>
    renderToStaticMarkup(createElement(GradeResponses, { rows }));
  expect(render(null)).toContain("אינם זמינים");
  const [a, b, c, d] = gradeCollections;
  const result = newsReceipts(JSON.stringify([
    a.marker, catalogAck(a.marker, 200, new Date(a.date)),
    b.marker, catalogAck(b.marker, 202, new Date(Date.parse(b.date) + 1000)),
    c.marker, catalogAck(c.marker, 200, new Date(Date.parse(c.date) - 1)),
    catalogAck(d.marker, 200, new Date(d.date)),
  ])).grades;
  expect(result.slice(0, 4).map(r => r.ack?.status ?? null)).toEqual([200, 202, null, null]);
  const html = render(result);
  expect(html).toContain("התקבלו 1 מתוך");
  expect(html).toContain("ממתינים לאימות מפתח 1");
  expect(html).not.toContain(a.marker);
});

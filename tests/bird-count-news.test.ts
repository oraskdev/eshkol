import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { BirdCount } from "../src/components/editorial/BirdCount";
import { activities, birdCountTitle } from "../src/lib/editorial/news-activities";
import { publicationVariants } from "../src/lib/editorial/news-editions";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import notices from "../content/news/education-notices.json";

vi.mock("server-only", () => ({}));

const original = notices.find(n => n.slug === "springs-valley-bird-count")!;
const now = new Date("2026-12-31T12:00:00Z");
const row = { ...original, channel: "news", publishedAt: new Date(+now - 47 * 3600_000) };

it.each(LOCALES)("shows the initial survey, solution and activity search in %s", locale => {
  const html = renderToStaticMarkup(createElement(BirdCount, { locale }));
  expect(html).toContain(birdCountTitle[locale]);
  expect(html).toContain("<bdi>6</bdi>");
  expect(html).toContain("<bdi>3</bdi>");
  expect(html.match(/<label>/g)).toHaveLength(4);
  expect(html).toContain("<summary>");
  expect(matchNews(row, locale, birdCountTitle[locale])?.slug).toBe(row.slug);
  expect(matchNews({ ...row, title: "Changed" }, locale, birdCountTitle[locale])).toBeNull();
});

it("counts only links on reviewed editions leaving in the first expiry group", () => {
  // Any previously plain edition can gain an activity in a later release.
  const linked = new Set<string>(activities.map(a => a.slug));
  const plain = notices.find(n => !linked.has(n.slug) &&
    publicationVariants({ ...n, channel: "news", publishedAt: now }).length === LOCALES.length);
  expect(plain).toBeDefined();
  const later = { ...plain!, channel: "news", publishedAt: now };
  for (const item of recentEditions(now, [later, row]).languages) {
    expect(item).toMatchObject({ count: 2, expiring: 1, withActivity: 1, expiringWithActivity: 1 });
  }
  for (const item of recentEditions(now, [{ ...later, publishedAt: new Date(+now - 48 * 3600_000) }, row]).languages) {
    expect(item).toMatchObject({ count: 2, expiring: 1, withActivity: 1, expiringWithActivity: 0 });
  }
});

it("does not offer classroom links for a changed text, a non-news item or an expired story", () => {
  for (const item of recentEditions(now, [{ ...row, sections: [] }, { ...row, channel: "magazine" },
    { ...row, publishedAt: new Date(+now - 49 * 3600_000) }]).languages) {
    expect(item).toMatchObject({ count: item.locale === "he" ? 1 : 0, withActivity: 0, expiringWithActivity: 0 });
  }
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { MealForecast, mealErrors } from "../src/components/editorial/MealForecast";
import { mealForecastTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES, localePath } from "../src/lib/i18n/config";
import notices from "../content/news/education-notices.json";

vi.mock("server-only", () => ({}));

const original = notices.find(n => n.slug === "milwaukee-cafeteria-forecast")!;
const now = new Date("2026-12-31T12:00:00Z");
const row = { ...original, channel: "news", publishedAt: new Date(+now - 47 * 3600_000) };

it("checks every pair of daily forecasts against separate surplus and shortage totals", () => {
  for (let a = 75; a <= 135; a += 5) for (let b = 75; b <= 135; b += 5) {
    const result = mealErrors(a, b);
    const surplus = Math.max(a - 105, 0) + Math.max(b - 105, 0);
    const shortage = Math.max(105 - a, 0) + Math.max(105 - b, 0);
    expect(result.total).toBe(210 + surplus - shortage);
    expect(result.mean).toBe((surplus + shortage) / 2);
    expect(result.cancels).toBe(surplus > 0 && surplus === shortage);
  }
  expect(mealErrors(100, 110)).toEqual({ differences: [-5, 5], total: 210, mean: 5, cancels: true });
});

it.each(LOCALES)("offers the worked comparison and correct classroom link in %s", locale => {
  const html = renderToStaticMarkup(createElement(MealForecast, { locale }));
  expect(html).toContain(mealForecastTitle[locale]);
  expect(html.match(/<label>/g)).toHaveLength(2);
  expect(html).toContain("<bdi>210</bdi>");
  expect(html).toContain((15).toLocaleString(locale));
  expect(html).toMatch(/<summary>.*100.*110.*210/);
  expect(matchNews(row, locale, mealForecastTitle[locale])?.slug).toBe(row.slug);
  const entry = recentEditions(now,[row]).leavingActivities.find(x => x.locale === locale);
  expect(entry).toEqual({
    title: mealForecastTitle[locale], locale,
    href: localePath(locale, "/news/" + row.slug) + "#meal-forecast",
  });
});

it("limits review links to approved editions in the first expiry group", () => {
  const bird = { ...notices.find(n => n.slug === "springs-valley-bird-count")!,
    channel: "news", publishedAt: now };
  const first = recentEditions(now, [bird, row]);
  expect(first.leavingActivities).toHaveLength(4);
  expect(first.leavingActivities.every(x => x.href.endsWith("#meal-forecast"))).toBe(true);
  expect(recentEditions(now, [bird, {...row,publishedAt:now}]).leavingActivities).toHaveLength(8);
  expect(recentEditions(now, [bird, {...row,sections:[]}]).leavingActivities).toEqual([]);
  expect(recentEditions(now, [{...row,channel:"magazine"},
    {...row,publishedAt:new Date(+now - 48 * 3600_000 - 1)},
    {...row,publishedAt:new Date(+now + 1)}]).leavingActivities).toEqual([]);
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { SurveyBounds } from "../src/components/editorial/SurveyBounds";
import { surveyBoundsTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import notices from "../content/news/education-notices.json";

const original = notices.find(n=>n.slug==="marquette-king-service-series")!;
const now = new Date("2026-12-31T12:00:00Z");

it.each(LOCALES)("checks all possible survey outcomes from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(SurveyBounds,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[50],[30],[24]]);
  const [[visitors],[respondents],[found]] = rows;
  const possible = Array.from({length:visitors-respondents+1}, (_,extra) =>
    (found + extra) * 100 / visitors);
  const expected = [
    respondents * 100 / visitors, found * 100 / respondents,
    Math.min(...possible), Math.max(...possible),
  ];
  expect(expected).toEqual([60,80,48,88]);
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,surveyBoundsTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,surveyBoundsTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-27T05:47:20.153Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

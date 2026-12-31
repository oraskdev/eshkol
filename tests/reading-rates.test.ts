import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ReadingRates } from "../src/components/editorial/ReadingRates";
import { readingRatesTitle } from "../src/lib/editorial/news-activities";
import { matchNews } from "../src/lib/editorial/news-search";
import { recentEditions } from "../src/lib/growth/news-edition-report";
import { LOCALES } from "../src/lib/i18n/config";
import notices from "../content/news/education-notices.json";

const original = notices.find(n=>n.slug==="hawaii-research-list")!;
const now = new Date("2026-12-31T12:00:00Z");

it.each(LOCALES)("checks click rates and total displays from visible %s data", locale => {
  const html = renderToStaticMarkup(createElement(ReadingRates,{locale}));
  const rows = Array.from(html.matchAll(/<dd>(.*?)<\/dd>/g), m => m[1].match(/\d+/g)!.map(Number));
  expect(rows).toEqual([[300,45],[120,30],[45]]);
  const [[showsA,clicksA],[showsB,clicksB],[target]] = rows;
  const rateA = 100 * clicksA / showsA;
  const rateB = 100 * clicksB / showsB;
  const expected = [rateA,rateB,rateB-rateA,showsB * target / clicksB];
  expect(expected).toEqual([15,25,10,180]);
  expect(Array.from(html.matchAll(/<strong dir="ltr">(\d+)<\/strong>/g), m=>Number(m[1]))).toEqual(expected);
  const options = Array.from(html.matchAll(/<select[^>]*>(.*?)<\/select>/g), m =>
    Array.from(m[1].matchAll(/>(\d+)<\/option>/g), v=>Number(v[1])));
  expect(options).toHaveLength(4);
  options.forEach((values,i) => {
    expect(new Set(values).size).toBe(4);
    expect(values).toContain(expected[i]);
  });
  expect(matchNews(original,locale,readingRatesTitle[locale])?.slug).toBe(original.slug);
  expect(matchNews({...original,sections:[]},locale,readingRatesTitle[locale])).toBeNull();
  const expired = {...original,channel:"news",publishedAt:new Date("2026-12-27T05:47:20.153Z")};
  expect(recentEditions(now,[expired]).stories).toBe(0);
});

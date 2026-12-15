import { expect, it } from "vitest";
import originals from "../content/news/education-notices.json";
import { matchNews } from "../src/lib/editorial/news-search";

const row = originals.find(x => x.slug === "library-congress-currency-trust")!;
it("finds classroom activities in the selected language and shows the relevant passage", () => {
  for (const [language, query, excerpt] of [
    ["he", "הַפְסָקָה נוספת", "ציירו כרטיס"],
    ["ar", "استراحة   إضافية", "ارسموا بطاقة"],
    ["en", "EXTRA recess", "Draw a ticket"],
    ["ru", "дополнительную перемену", "Нарисуйте билет"],
  ] as const) {
    const result = matchNews(row, language, query);
    expect(result?.slug).toBe(row.slug);
    expect(result?.intro).toContain(excerpt);
  }
});
it("keeps language boundaries and withdraws outdated translations, even on a matching search", () => {
  expect(matchNews(row, "ru", "extra recess")).toBeNull();
  expect(matchNews({...row, title:"תיקון"}, "en", "ticket")).toBeNull();
  expect(matchNews(row, "ar", "ـ")).toBeNull();
  expect(matchNews(row, "he", "שטר")?.intro).toBe(row.intro);
});

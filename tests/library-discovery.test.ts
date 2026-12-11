import { expect, it } from "vitest";
import { libraryQuery, matchesLearningBand } from "../src/lib/learning/search";
import { pageSize, resultPage, resultMetadata } from "../src/lib/learning/result-pages";
import { worksheetEntries } from "../src/lib/learning/worksheet-filters";

it("finds grade and subject requests without expanding the grade to a whole school band", () => {
  const entries = worksheetEntries();
  for (const [text, band, subject] of [
    ["דפי עבודה בחשבון לכיתה א׳", "א", "מתמטיקה"],
    ["דף עבודה באנגלית לכיתה 2 להדפסה", "ב", "אנגלית"],
  ]) {
    const query = libraryQuery(text);
    expect(query).toEqual({ band, subject, text: "", sheetsOnly: true });
    const rows = entries.filter(row => matchesLearningBand(row.band, query.band) && row.subjects.includes(query.subject));
    expect(rows.length).toBeGreaterThan(0);
  }
  expect(libraryQuery("שברים לכיתה ד")).toMatchObject({ band: "ד", text: "שברים", sheetsOnly: false });
  expect(libraryQuery("כיתה י״ב")).toMatchObject({ band: "יב" });
  expect(libraryQuery("ספר לכיתה אקדמית").band).toBe("");
});

it("keeps every matching result reachable exactly once, including the last partial page", () => {
  const rows = Array.from({ length: pageSize * 2 + 1 }, (_, index) => index);
  expect(["1", "2", "3"].flatMap(n => resultPage(rows, n).items)).toEqual(rows);
  expect(resultPage([], undefined).pages).toBe(1);
  expect(resultPage(rows, ["2", "3"]).current).toBe(1);
  expect(resultMetadata({}, "/learn", { page: "2" }).alternates?.canonical).toBe("https://kitaalef.com/learn?page=2");
  expect(resultMetadata({}, "/learn", { page: "2", q: "שטח" }).robots).toEqual({ index: false, follow: true });
});

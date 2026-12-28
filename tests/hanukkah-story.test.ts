import { expect, it } from "vitest";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { matchWorksheet, worksheetEntries, worksheetSourcesForBand } from "../src/lib/learning/worksheet-filters";
import { worksheets } from "../src/lib/learning/worksheet-catalog";
import answers from "../src/lib/learning/worksheet-answers.json";
import questions from "../src/lib/learning/additional-questions.json";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const sheet = "hanukkah-story-of-the-holiday";
const lesson = "hanukkah-one-jar-eight-days";
const subject = "חגים ומועדים";
const levels = ["בסיס", "ביניים", "יישום", "העמקה"];

it("connects the original holiday URL to Grade 3 without promoting adjacent grades", () => {
  const papers = worksheets.filter(w => w.slug === sheet);
  const topics = resources.filter(r => r.slug === lesson);
  expect(topics).toMatchObject([{ band: "ג", subject }]);
  expect(papers).toMatchObject([{ band: topics[0].band, topic: lesson, subjects: [subject] }]);
  expect(papers[0].stages?.map(s => s.level)).toEqual(levels);
  expect(papers[0].stages?.map(s => s.prompt)).toEqual(answers[sheet].map(a => a.prompt));
  expect(papers[0].preview).toEqual(answers[sheet][0].prompt);
  const rows = worksheetEntries(papers, topics);
  for (const band of ["גן 4–5", "גן 5–6", "א", "ב", "ג", "ד"]) {
    for (const level of ["", ...levels]) {
      expect(rows.some(row => matchWorksheet(row, { band, subject, level }))).toBe(band === "ג");
    }
  }
  for (const band of ["א", "ב", "ג"]) {
    expect(worksheetSourcesForBand(rows, topics, band).has(subject)).toBe(band === "ג");
  }
  expect(findTeachingSource(sheet)?.url).toBe("https://www.sefaria.org/Shabbat.21b.10");
  expect(findTeachingSource(lesson)).toEqual(findTeachingSource(sheet));
  for (const path of ["/learn/" + lesson, "/worksheets/" + sheet, "/learn/hanukkiah-candles-each-night"]) {
    expect(measurementRevisions[path]).toBeTruthy();
  }
});

it("keeps the container, expected duration, narrated duration and later commemoration distinct", () => {
  // Shabbat 21b:10. Resolve the letter cards from their meanings, independently of the answer.
  const [drawing, order, label, comparison] = answers[sheet];
  expect(drawing.answer).toMatch(/פך אחד.*יום אחד/);
  const cards = Array.from(order.prompt.matchAll(/([אבג]) – ([^.]+)/gu));
  const chronology = ["חיפשו", "הדליקו", "קבעו"].map(event => cards.find(c => c[2].startsWith(event))?.[1]);
  expect(chronology).toEqual(["ב", "ג", "א"]);
  expect(order.answer).toContain(chronology.join(", "));
  expect(order.answer).toContain("בשנה הבאה");
  expect(label.answer).toMatch(/פך אחד.*שמונה ימים/);
  expect(comparison.answer).toMatch(/ליום אחד.*לשמונה ימים.*לשמונה ימים.*לשמונה ימים/);
  expect(comparison.why).toContain("רק בסיפור המקורי");
  expect(questions[lesson][1]).toBe("ימי ההדלקה");
});

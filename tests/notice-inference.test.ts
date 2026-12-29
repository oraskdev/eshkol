import { it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resources } from "../src/lib/learning/catalog";
import { findTeachingSource } from "../src/lib/learning/teaching-source";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";
import questions from "../src/lib/learning/additional-questions.json";
import { NoticeLab } from "../src/app/learn/[slug]/NoticeLab";
import { newsCatalogs, catalogReceipts, catalogAck } from "../src/lib/growth/news-catalog-receipts";
import { CatalogSubmissions } from "../src/app/(national)/admin/growth/NewsWindow";

it("offers high school readers a B1 lesson with a pass condition and nine claims", () => {
  const slug = "english-notice-inference";
  const matches = resources.filter(row => row.slug === slug);
  expect(matches).toMatchObject([{band: "י׳–י״ב", subject: "אנגלית"}]);
  expect(findTeachingSource(slug)?.sheets).toHaveLength(10);
  expect(findTeachingSource(slug)).toMatchObject({title: "LearnEnglish Teens – B1 reading"});
  expect(measurementRevisions["/learn/"+slug]).toBeTruthy();
  expect(matches[0].example).toContain("unless you have already uploaded a copy");
  expect(questions[slug][1]).toBe("להביא את הכרטיס ביום שישי");
  const markup = renderToStaticMarkup(createElement(NoticeLab));
  expect(markup.match(/<legend>/g)).toHaveLength(9);
  expect(markup.match(/aria-pressed="false"/g)).toHaveLength(27);
  expect(markup.match(/lang="en" dir="ltr"/g)).toHaveLength(3);
  expect(markup).toContain("Each student voted for one film");
});

it("keeps the most recent valid receipt regardless of record order and identifies stale ones", () => {
  const marker = newsCatalogs[0].marker!;
  const accepted = catalogAck(marker, 200, new Date("2026-12-30T05:00Z"));
  const pending = catalogAck(marker, 202, new Date("2026-12-30T03:00Z"));
  const invalid = marker + ":202:2027-02-29T00:00:00.000Z";
  for (const records of [[accepted,pending], [pending,accepted]]) {
    const rows = catalogReceipts(JSON.stringify([marker,...records,invalid]));
    expect(rows[0].ack?.status).toBe(200);
  }
  const stale = catalogAck(marker,200,new Date("2026-12-01T00:00Z"));
  const rows = catalogReceipts(JSON.stringify([marker,stale]));
  const html = renderToStaticMarkup(createElement(CatalogSubmissions,{rows}));
  expect(html).toContain("התקבלו 0 מתוך 4");
  expect(html).toContain("אישור שקדם לעדכון 1");
  expect(html).toContain("ללא תשובה שמורה לעדכון 3");
  expect(html).toContain("2026-12-01 00:00 UTC");
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { EnglishPractice } from "../src/app/(national)/admin/growth/EnglishPractice";
import { englishPractice, englishPracticeRows } from "../src/lib/growth/english-practice";

it("distinguishes unavailable inventory from measured gaps", () => {
  const summary = englishPractice([]);
  expect(summary).toBeNull();
  expect(renderToStaticMarkup(createElement(EnglishPractice, { summary }))).toContain("אינם זמינים");
});

it("counts distinct English pages by exact band and language and links to the needed work", () => {
  const paper = { slug: "fair-share", band: "ב׳–ו׳", title: "דוגמה", subject: "אנגלית" };
  const summary = englishPractice([
    paper, paper,
    { ...paper, band: "ז׳–ט׳", slug: "ru-eng-past-simple-ed-did", lang: "ru" },
    { ...paper, band: "ז׳–ט׳", slug: "ar-en-passive-voice", lang: "ar" },
    { ...paper, slug: "no-example", band: "ז׳–ט׳" },
    { ...paper, slug: "another", subject: "חשבון" },
  ]);
  expect(summary).toMatchObject({ total: 4, worked: 3, interactive: 2 });
  expect(summary?.rows).toHaveLength(4);
  expect(englishPracticeRows(summary!).slice(1)).toContainEqual(["ז׳–ט׳", "ru", 1, 0, 0, 1]);
  expect(summary?.rows.find(row => row.lang === "ru")).toMatchObject({ interactive: 1, gaps: [] });
  const html = renderToStaticMarkup(createElement(EnglishPractice, { summary }));
  expect(html).toContain('href="/learn/' + paper.slug + '#worked-explanation"');
  expect(html).toContain('href="/learn/no-example"');
  expect(html).toContain("שיעור אחד");
  expect(html).toContain("קבוצות שבהן יש משוב בכל השיעורים (2)");
  expect(html.indexOf("ללא דוגמה")).toBeLessThan(html.indexOf("קבוצות שבהן"));
  expect(html).toContain("ז׳–ט׳ · רוסית");
  expect(html).toContain("ז׳–ט׳ · ערבית");
  expect(html).not.toContain(" 1 שיעורים");
  expect(html).not.toContain('href="/learn/another"');
  expect(html).toContain('href="/learn/ru-eng-past-simple-ed-did#worked-explanation"');
});

it("separates missing examples from feedback-only gaps within one band", () => {
  const paper = { band: "ב׳–ו׳", subject: "אנגלית", title: "תרגול" };
  const summary = englishPractice([
    { ...paper, slug: "fair-share" },
    { ...paper, slug: "missing-one" },
    { ...paper, slug: "missing-two" },
    { ...paper, slug: "english-a-an" },
  ]);
  expect(summary).toMatchObject({ total: 4, worked: 2, interactive: 1 });
  const html = renderToStaticMarkup(createElement(EnglishPractice, { summary }));
  expect(html).toContain("ללא דוגמה פתורה — 2 שיעורים");
  expect(html).toContain("עם דוגמה אך ללא בחירה עם משוב — שיעור אחד");
  expect(html).not.toContain("קבוצות שבהן");
  expect(html).toContain('href="/admin/growth/export?report=english-practice"');
  expect(englishPracticeRows(summary!)).toEqual([
    ["band", "language", "lessons", "missing_example", "example_without_feedback", "interactive"],
    ["ב׳–ו׳", "he", 4, 2, 1, 1],
  ]);
  expect(html.match(/<h4>/g)).toHaveLength(2);
  expect(html.match(/href="\/learn\//g)).toHaveLength(3);
  expect(html).toContain('href="/learn/fair-share#worked-explanation"');
  expect(html).not.toContain('href="/learn/english-a-an');
});

it("shows one review link per complete group and keeps the export aggregate only", () => {
  const paper = { band: "ה׳–ז׳", subject: "אנגלית", title: "בדיקת תרגול" };
  const summary = englishPractice([
    { ...paper, slug: "english-present-simple-vs-continuous" },
    { ...paper, slug: "english-irregular-past-vowel-groups" },
  ]);
  const html = renderToStaticMarkup(createElement(EnglishPractice, { summary }));
  expect(html).toContain("בכל שיעורי האנגלית");
  expect(html).not.toContain("ללא דוגמה");
  expect(html.match(/#worked-explanation/g)).toHaveLength(1);
  expect(englishPracticeRows(summary!).slice(1)).toEqual([["ה׳–ז׳", "he", 2, 0, 0, 2]]);
});

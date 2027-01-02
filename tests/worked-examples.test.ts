import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { WorkedExamples } from "../src/app/(national)/admin/growth/WorkedExamples";
import { workedExamples, exampleRows } from "../src/lib/growth/worked-examples";
import primary from "../src/lib/learning/primary-math-examples.json";
import { explanations } from "../src/lib/learning/explanations";
import { editorialSnapshotLessons } from "../src/lib/learning/catalog";
import { measurementRevisions } from "../src/lib/learning/measurement-revisions";

const lesson = {slug:"complete-a-ten", title:"דוגמה", subject:"מתמטיקה", band:"א׳–ג׳"};

it("reports unavailable or inconsistent inventory separately from measured zero", () => {
  expect(workedExamples([])).toBeNull();
  expect(workedExamples([lesson, {...lesson, band:"ד"}])).toBeNull();
  const fallback = renderToStaticMarkup(createElement(WorkedExamples, {summary:null}));
  expect(fallback).toContain("אינם זמינים");
  expect(fallback).not.toContain("export");
  expect(workedExamples([{...lesson,slug:"unknown-lesson"}])).toMatchObject({total:1,worked:0,missing:1});
});

it("groups exact catalog paths once and exports only content fields", () => {
  const summary = workedExamples([lesson,lesson,
    {...lesson,slug:"other"}, {...lesson,slug:"another"},
    {...lesson,slug:"other-ru",lang:"ru"}, {...lesson,slug:"older",band:"ד"},
    {...lesson,slug:"different",subject:"מדעים"},
  ])!;
  expect(summary).toMatchObject({total:6,worked:1,missing:5});
  expect(summary.rows).toHaveLength(4);
  expect(exampleRows(summary)[1]).toEqual(["מתמטיקה","א׳–ג׳","he",3,1,2,"/learn/another"]);
  expect(exampleRows(summary).slice(1)).toContainEqual(["מתמטיקה","א׳–ג׳","ru",1,0,1,"/learn/other-ru"]);
  const html = renderToStaticMarkup(createElement(WorkedExamples, {summary}));
  expect(html).toContain("/admin/growth/export?report=worked-examples");
  expect(html).toContain('href="/learn/another"');
  expect(html).not.toContain('href="/learn/complete-a-ten"');
  expect(exampleRows(summary)[1]).not.toContain(lesson.title);
});

it("attaches complete, distinct solutions only to reviewed primary mathematics lessons", () => {
  const entries = Object.entries(primary);
  expect(entries).toHaveLength(21);
  const texts = new Set<string>();
  for (const [slug, item] of entries) {
    expect(editorialSnapshotLessons.find(r=>r.slug===slug)).toMatchObject({subject:lesson.subject,band:lesson.band});
    expect(explanations[slug]).toEqual(item);
    expect(measurementRevisions["/learn/"+slug]).toBeTruthy();
    expect(item.steps).toHaveLength(3);
    for (const text of [item.title,item.problem,...item.steps,item.check]) {
      expect(text).toMatch(/[א-ת]/);
      expect(texts.has(text)).toBe(false);
      texts.add(text);
    }
  }
});

it("checks the numerical results independently of the text", () => {
  const results: Record<keyof typeof primary,number> = {
    "clock-hand-travel":(2+12-10)*5, "complete-a-ten":9+7,
    "counting-combinations":2*4, "double-neighbour":8+9,
    "equal-groups-or-addition":3*4+2, "estimate-first":48+33,
    "exchange-tens":50-7, "measuring-from-offset":13-4,
    "measuring-lengths":[14,9,12].sort((a,b)=>a-b)[1], "missing-addend":34-26,
    "navigate-floor-grid":2+3, "number-line-interpretation":40-(40-20)/4,
    "ordinal-versus-count":12-7, "paired-socks-parity":7%2+5%2,
    "reading-a-pictogram":12-2*4, "remove-two-compare":(16-2)-(10-2),
    "reporting-changes":(40-28)-(44-35), "shifting-numbers":17+6,
    "tile-area-coverage":4*5-(2*5+3), "understanding-parity":9+2,
    "unlabelled-number-line":12-(24-12)/3,
  };
  for (const slug of Object.keys(primary) as (keyof typeof primary)[]) {
    expect(primary[slug].steps[2].match(/\d+/g)?.map(Number),slug).toContain(results[slug]);
  }
});

it("shows every unique missing title in its own language group without adding fields to CSV", () => {
  const first = { ...lesson, slug: "missing-x", title: "בדיקת אורך" };
  const second = { ...lesson, slug: "missing-b", title: "בדיקת רוחב" };
  const arabic = { ...lesson, lang: "ar" as const, slug: "missing-ar", title: "المسافة" };
  const summary = workedExamples([first, first, lesson, second, arabic])!;
  expect(summary.rows.map(r => r.gaps.map(g => g.slug))).toEqual([[first.slug, second.slug], [arabic.slug]]);
  const html = renderToStaticMarkup(createElement(WorkedExamples, { summary }));
  for (const item of [first, second, arabic]) {
    expect(html.split('href="/learn/' + item.slug + '"')).toHaveLength(2);
    expect(html).toContain(item.title);
    expect(exampleRows(summary).flat()).not.toContain(item.title);
  }
  expect(html).toContain('<bdi lang="ar">المسافة</bdi>');
  expect(html).not.toContain('href="/learn/complete-a-ten"');
  expect(exampleRows(summary).every(row => row.length === 7)).toBe(true);
});

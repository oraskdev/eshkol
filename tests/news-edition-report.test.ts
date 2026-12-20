import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { prisma, resetDb } from "./helpers";
import notices from "../content/news/education-notices.json";
import { newsEditionReport } from "../src/lib/growth/news-edition-report";
import { DailyEditions } from "@/app/(national)/admin/growth/NewsWindow";
import { CountingReaders, countingStory } from "@/components/editorial/CountingReaders";
import { LOCALES, localePath } from "@/lib/i18n/config";

vi.mock("server-only", () => ({}));
beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const now = new Date("2026-12-20T05:00Z");
function story(slug: string) {
  const { title, intro, sections, resource } = notices.find(item => item.slug === slug)!;
  return { slug, title, intro, sections, resource, publishedAt: now, status: "PUBLISHED",
    origin: "test", category: "education", channel: "news", evidence: [], version: "1" };
}

it("counts distinct published stories since Israel midnight and flags corrected translations", async () => {
  const row = story(countingStory);
  const revised = story("three-summers-data-evidence");
  await prisma.publication.createMany({ data: [
    { ...row, publishedAt: new Date("2026-12-19T22:00Z") },
    { ...revised, intro: "תיקון לפני תרגום" },
    { ...row, slug: "yesterday", publishedAt: new Date("2026-12-19T21:59:59Z") },
    { ...row, slug: "embargo", publishedAt: new Date(+now + 1) },
    { ...row, slug: "held", status: "DRAFT" },
    { ...row, slug: "guide", channel: "magazine" },
  ] });
  const report = await newsEditionReport(now);
  expect(report.complete).toBe(1);
  expect(report.languages).toEqual(LOCALES.map(locale => ({locale,
    count: locale === "he" ? 2 : 1, remaining: locale === "he" ? 8 : 9})));
  expect(report.gaps).toEqual([{slug:revised.slug,title:revised.title,missing:["ar","en","ru"]}]);
  const html = renderToStaticMarkup(createElement(DailyEditions, { report }));
  expect(html).toContain("/news/" + revised.slug);
  expect(html).not.toContain("תיקון לפני תרגום");
  await prisma.publication.update({where:{slug:revised.slug}, data:{intro:revised.intro}});
  expect(await newsEditionReport(now)).toMatchObject({complete:2, gaps:[]});
});

it("distinguishes no publications from unavailable publication data", async () => {
  const empty = await newsEditionReport(now);
  expect(empty.complete).toBe(0);
  expect(empty.languages.every(x=>x.count===0 && x.remaining===10)).toBe(true);
  const html = renderToStaticMarkup(createElement(DailyEditions, {report:null}));
  expect(html).toContain('role="status"');
  expect(html).not.toContain("0");
});

it.each(LOCALES)("offers a worked example in %s even when the source article is withdrawn", locale => {
  const html = (showStory: boolean) => renderToStaticMarkup(createElement(CountingReaders, {locale,showStory}));
  const path = localePath(locale, "/news/" + countingStory);
  expect(html(true)).toContain(path);
  const offline = html(false);
  expect(offline).not.toContain(path);
  expect(offline).toContain("16");
  expect(offline.match(/<summary>/g)).toHaveLength(2);
});

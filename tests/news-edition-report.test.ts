import { TourBudget } from "../src/components/editorial/TourBudget";
import { VoiceLab } from "../src/components/editorial/VoiceLab";
import { RateLab } from "../src/components/editorial/RateLab";
import { ArchiveLab } from "../src/components/editorial/ArchiveLab";
import { BookingLab } from "../src/components/editorial/BookingLab";
import { SurveyLab } from "../src/components/editorial/SurveyLab";
import { LibraryLab } from "../src/components/editorial/LibraryLab";
import { DeliveryLab } from "../src/components/editorial/DeliveryLab";
import { PixelLab } from "../src/components/editorial/PixelLab";
import { DiceLab } from "@/components/editorial/DiceLab";
import { EnergyLab } from "@/components/editorial/EnergyLab";
import { editionRevision, modifiedDate } from "@/lib/editorial/news-editions";
import { catalogTiming, newsInspections, editionInspections, editionTiming } from "../src/lib/growth/news-inspections";
import { SITE } from "../src/lib/public-site";
import { ShelfSample, censusStory } from "@/components/editorial/ShelfSample";
import { catalogReceipts, newsReceipts, catalogAck, activityEditions } from "../src/lib/growth/news-catalog-receipts";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { prisma, resetDb } from "./helpers";
import notices from "../content/news/education-notices.json";
import { editionStreak, newsEditionReport, weeklyLanguages, weeklyCompletion } from "../src/lib/growth/news-edition-report";
import { ActivitySubmissions, EditionInspections, CatalogInspections, CatalogSubmissions, DailyEditions, PreviousEditions } from "@/app/(national)/admin/growth/NewsWindow";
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
  expect(report.gaps).toEqual([{slug:revised.slug,title:revised.title,needsReview:true,missing:["ar","en","ru"]}]);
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
  expect(offline.match(/<summary>/g)).toHaveLength(6);
});

it("keeps corrected stories in their original Israel day for seven full days", async () => {
  const row = story(countingStory);
  const revised = story("three-summers-data-evidence");
  const first = new Date("2026-12-12T22:00:00Z");
  const yesterday = new Date("2026-12-19T21:59:59Z");
  await prisma.publication.createMany({data: [
    { ...row, publishedAt: first },
    { ...row, publishedAt: new Date(+first - 1), slug: "too-old" },
    { ...revised, publishedAt: yesterday, intro: "תיקון" },
    { ...row, publishedAt: yesterday, status: "DRAFT", slug: "private" },
    { ...row, slug: "today" },
  ]});
  const report = await newsEditionReport(now);
  expect(report.previous).toHaveLength(7);
  expect(report.previous[0]).toMatchObject({date:"2026-12-19", published:1, complete:0, missingCopies:3});
  expect(report.previous[6]).toMatchObject({date:"2026-12-13", published:1, complete:1, missingCopies:0});
  expect(report.previous[1]).toMatchObject({published:0, missingCopies:0, gaps:[]});
  expect(report.previous[0].languages.map(l=>l.count)).toEqual([1,0,0,0]);
  expect(report.outstanding).toBe(3);
  expect(report.weekly.reduce((sum, row) => sum + row.missing, 0)).toBe(report.outstanding);
  expect(report.weekly.find(row => row.locale === "he")).toMatchObject({editions:2, shortfall:68, missing:0});
  expect(report.missingCopies).toBe(3);
  expect(report.pace.completed.map(d=>d.count)).toEqual(report.previous.map(d=>d.published));
  const html = renderToStaticMarkup(createElement(PreviousEditions,{report}));
  expect(html).toContain("report=news-week&amp;day=2026-12-20");
  expect(html).toContain("/news/" + revised.slug);
  expect(html).not.toMatch(/private|too-old|\/news\/today|תיקון<\/a>/);
  await prisma.publication.update({where:{slug:revised.slug}, data:{intro:revised.intro}});
  expect(html).toContain("כתבות שפורסמו 2 · בכל ארבע השפות 1 · כתבות לבדיקה 1");
  expect(html).toContain("ימים ללא פרסום 5");
  expect(html).toContain('המועד המוקדם ביותר עם תרגומים לבדיקה <time dateTime="2026-12-19"');
  const updated = renderToStaticMarkup(createElement(PreviousEditions,{report: await newsEditionReport(now)}));
  expect(updated).toContain("בכל ארבע השפות 2 · כתבות לבדיקה 0");
  expect(updated).not.toContain("המועד המוקדם");
  expect((await newsEditionReport(now)).outstanding).toBe(0);
});

it.each(LOCALES)("checks nonresponse bounds and the majority threshold in %s", locale => {
  const html = renderToStaticMarkup(createElement(CountingReaders, {locale, showStory:false}));
  const outcomes = Array.from({length: 1 << 6}, (_, mask) =>
    8 + mask.toString(2).split("1").length - 1);
  const answer = html.split("</summary>").at(-1)!;
  for (const n of [Math.min(...outcomes), Math.max(...outcomes), Math.min(...outcomes.filter(n=>n>16/2))])
    expect(answer).toContain(String(n));
  expect(html).toContain(String(100*8/10));
});

it("separates translation debt from daily shortfalls without carrying surpluses", () => {
  const days = [[12, 11], [8, 6], [0, 0]].map(([published, copies]) => ({
    published,
    languages: LOCALES.map(locale => {
      const count = locale === "he" ? published : copies;
      return { locale, count, remaining: Math.max(0, 10 - count) };
    }).reverse(),
  }));
  const result = weeklyLanguages(days);
  expect(result.find(row => row.locale === "he")).toMatchObject({editions:20, daysMet:1, missing:0, shortfall:12});
  for (const row of result.filter(row => row.locale !== "he")) {
    expect(row).toMatchObject({editions:17, daysMet:1, missing:3, shortfall:14});
  }
});

it.each(LOCALES)("offers all seven vote totals and a labeled result before hydration in %s", locale => {
  const html = renderToStaticMarkup(createElement(CountingReaders, {locale, showStory:false}));
  expect(html.match(/<option /g)).toHaveLength(7);
  expect(html).toContain('<label for=');
  expect(html).toMatch(/<select [^>]*disabled/);
  expect(html).toContain('<output for=');
  expect(html).toContain('8 + 0 = 8');
  expect(html).toContain('2 + 6 = 8');
  expect(html.match(/data-against="true"/g)).toHaveLength(8);
});

it("keeps unavailable receipt storage separate from unconfirmed submissions", () => {
  expect(() => catalogReceipts('{"reason":"not an array"}')).toThrow();
  const missing=renderToStaticMarkup(createElement(CatalogSubmissions,{rows:null}));
  expect(missing).toContain('role="status"');
  expect(missing).not.toContain('מתוך');
  const report=renderToStaticMarkup(createElement(CatalogSubmissions,{rows:catalogReceipts(null)}));
  expect(report.match(/אין אישור שמור/g)).toHaveLength(4);
  expect(report).not.toContain('הבקשה התקבלה');
});

it.each(LOCALES)("checks the two shelf estimates and withdrawal behavior in %s", locale => {
  const render=(showStory:boolean)=>renderToStaticMarkup(createElement(ShelfSample,{locale,showStory}));
  const html = render(true);
  const values=[...html.matchAll(/<td>(\d+)<\/td>/g)].map(m=>Number(m[1]));
  expect(values).toEqual([50,6,150,2]);
  const [a,x,b,y]=values;
  const result=html.split("<section")[0].split("</summary>").at(-1)!;
  expect(result).toContain(String(a*x/10+b*y/10));
  expect(html.split("<table")[0]).toContain(String((a+b)*(x+y)/20));
  expect(html).toContain(localePath(locale,"/news/"+censusStory));
  expect(render(false)).not.toContain('href=');
  expect(html.match(/scope="row"/g)).toHaveLength(2);
});

it.each(LOCALES)("checks each draw and the second estimate without scripts in %s", locale => {
  const html = renderToStaticMarkup(createElement(ShelfSample, {locale,showStory:false}));
  const choices = [...html.matchAll(/(\d+)\/50 (=|&gt;) (\d+)\/150/g)];
  expect(choices).toHaveLength(3);
  expect(choices.map(m=>Number(m[1]))).toEqual([10,5,15]);
  for (const [, a, sign, b] of choices) {
    expect(Number(a)+Number(b)).toBe(20);
    expect(Number(a)*150/(Number(b)*50)).toBe(sign === "=" ? 1 : Number(a) === 10 ? 3 : 9);
  }
  expect(html).toContain("(3 + 4) × 10 = " + (200 * 7 / 20));
});

it("uses only live catalog records and never displays a provider-supplied URL", async () => {
  const row = {section:"news",verdict:"PASS",inspectedAt:now,lastCrawlAt:new Date("2026-12-19T21:00Z")};
  await prisma.seoUrlStatus.createMany({data:[
    {...row,url:SITE+"/news",path:"/news"},
    {...row,url:SITE+"/en/news",path:"/en/news",inSitemap:false},
    {...row,url:SITE+"/ar/news",path:"/ar/news",googleCanonical:SITE+"/hidden-test"},
    {...row,url:SITE+"/ru/news",path:"/ru/news",inspectedAt:null},
    {...row,url:SITE+"/hidden-test",path:"/hidden-test"},
  ]});
  const rows = await newsInspections();
  expect(rows.filter(r=>r.result)).toHaveLength(2);
  expect(rows.find(r=>r.locale==="he")?.result).toMatchObject({older:true,status:"באינדקס"});
  const html = renderToStaticMarkup(createElement(CatalogInspections,{rows}));
  expect(html).toContain("Google בחרה כתובת אחרת");
  expect(html).not.toContain("hidden-test");
  expect(html.match(/באינדקס<\/strong>/g)).toHaveLength(1);
  expect(html.match(/אין בדיקה שמורה/g)).toHaveLength(2);
});

it("distinguishes unavailable inspection storage from records awaiting inspection", async () => {
  const empty = renderToStaticMarkup(createElement(CatalogInspections,{rows:await newsInspections()}));
  expect(empty.match(/אין בדיקה שמורה/g)).toHaveLength(4);
  const unavailable = renderToStaticMarkup(createElement(CatalogInspections,{rows:null}));
  expect(unavailable).toContain('role="status"');
  expect(unavailable).not.toContain("מתוך");
});

it("shows the latest inspection failure even if the previous canonical remains stored", async () => {
  await prisma.seoUrlStatus.create({data:{
    section:"news", url:SITE+"/news", path:"/news", inspectedAt:now,
    verdict:"ERROR", coverageState:"Submitted and indexed", googleCanonical:SITE+"/another", lastCrawlAt:now,
  }});
  const result = (await newsInspections()).find(r=>r.locale==="he")?.result;
  expect(result?.status).toBe("הבדיקה נכשלה");
  expect(result).toMatchObject({group:"failed",crawl:null,older:false});
});

it("limits inspection links to today's actual editions after corrections", async () => {
  const original = story(countingStory), changed = story("three-summers-data-evidence");
  await prisma.publication.createMany({data:[original, {...changed,intro:"תיקון"},
    {...original,slug:"embargo",publishedAt:new Date(+now+1)}, {...original,slug:"unpublished",status:"DRAFT"}]});
  const report = await newsEditionReport(now);
  expect(report.articles).toHaveLength(5);
  const path = "/news/"+countingStory;
  const status = {section:"news", inspectedAt:now, verdict:"PASS"};
  await prisma.seoUrlStatus.createMany({data:[
    {...status, path,url:SITE+path},
    {...status, path,url:SITE+"/en"+path, googleCanonical:SITE+"/private-test"},
    {...status, path,url:SITE+"/ru"+path, inSitemap:false},
    {...status, path,url:SITE+"/ar"+path,verdict:"ERROR"},
  ]});
  const rows = await editionInspections(report);
  expect(rows.filter(r => r.checked)).toHaveLength(3);
  const html = renderToStaticMarkup(createElement(EditionInspections,{rows}));
  expect(html.match(/<a href=/g)).toHaveLength(5);
  expect(html).toContain('הבדיקה נכשלה');
  expect(html).toContain('Google בחרה כתובת אחרת');
  expect(html).not.toMatch(/private-test|embargo|unpublished|en\/news\/three-summers/);
});

it("separates an empty publication day from a failed inspection lookup", async () => {
  const rows = await editionInspections(await newsEditionReport(now));
  expect(renderToStaticMarkup(createElement(EditionInspections,{rows}))).toContain("עדיין אין");
  const failed = renderToStaticMarkup(createElement(EditionInspections,{rows:null}));
  expect(failed).toContain('role="status"');
  expect(failed).not.toContain('מתוך');
});

it("distinguishes an old crawl from a new inspection of a corrected edition", async () => {
  const updatedAt = new Date(+now - 1000);
  await prisma.publication.create({data:{...story(countingStory), updatedAt, publishedAt:new Date(+now - 5000)}});
  const report = await newsEditionReport(now);
  const article = report.articles.find(a => a.locale === "he")!;
  expect(article.updated).toBe(updatedAt.toISOString());
  const path = article.path;
  await prisma.seoUrlStatus.create({data:{section:"news", url:SITE+path, path, inspectedAt:now,
    lastCrawlAt:new Date(+now - 4000), verdict:"PASS"}});
  const rows = await editionInspections(report);
  expect(rows.find(r => r.path === path)?.timing).toContain("הסריקה האחרונה קדמה");
  expect(renderToStaticMarkup(createElement(EditionInspections,{rows}))).toContain("עדכון המהדורה");
  const stamp = now.toISOString();
  expect(editionTiming(article, new Date(+now-2000).toISOString(), null)).toContain("הבדיקה קדמה");
  expect(editionTiming({...article, revised:null}, stamp, stamp)).toBeNull();
  expect(editionTiming(article, stamp, null)).toContain("אין מועד סריקה");
  expect(editionTiming({...article, revised:"2026-12-20"}, stamp, stamp)).toContain("אינו ידוע");
  expect(editionTiming({...article, revised:"2026-12-21"}, stamp, stamp)).toContain("הבדיקה קדמה");
});

it("counts mutually exclusive evidence ages without treating a failed check as a valid crawl", async () => {
  const sample = story(countingStory);
  await prisma.publication.create({data:{ ...sample, updatedAt:now, publishedAt:now }});
  const { articles } = await newsEditionReport(now);
  const [a] = articles;
  const examples = ["older", "failed", "unknown", "missing", "current"].map((key, i) => ({
    ...a, revised:null, updated:now.toISOString(), path:"/news/check-"+i, title:key,
  }));
  const checked = new Date(+now + 2000);
  await prisma.seoUrlStatus.createMany({data:examples.filter(r => r.title !== "missing").map(r => ({
    section:"news", path:r.path, url:SITE+r.path, inspectedAt:checked,
    lastCrawlAt:r.title === "unknown" ? null : new Date(+now + (r.title === "older" ? -1000 : 1000)),
    verdict:r.title === "failed" ? "ERROR" : "PASS",
  }))});
  const rows = await editionInspections({articles:examples});
  expect(rows.map(r => r.group)).toEqual(examples.map(r => r.title));
  expect(rows[1].crawl).toBeNull();
  const html = renderToStaticMarkup(createElement(EditionInspections,{rows}));
  expect(html).toContain("בדיקות שנכשלו 1");
  expect(html).toContain("נתונים מלפני העדכון 1");
  expect([...html.matchAll(/href="\/news\/check-(\d)"/g)].map(m => m[1])).toEqual(["1","3","0","2","4"]);
  expect(html.split('aria-label="עדכניות הבדיקות לפי מהדורה"')[1].split("</ul>")[0].match(/<strong>1<\/strong>/g)).toHaveLength(5);
});

it("ships the same overnight energy problems and unit source without requiring hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(EnergyLab, {locale}));
    expect(html.match(/<select/g)).toHaveLength(3);
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html).toContain("50 W × 12 h = 600 Wh");
    expect(html).toContain("50 × 14 − 600 = 100 Wh");
    expect(html).toContain("(600 − 120) ÷ 12 = 40 W");
    expect(html).toContain("www.eia.gov/energyexplained/electricity/measuring-electricity.php");
  }
  expect(editionRevision("colombia-student-microgrid", null)).toBe("2026-12-21");
  expect(editionRevision("colombia-student-microgrid", "2026-12-22")).toBe("2026-12-22");
});

it("offers a daily export only when the dashboard has inspection rows", async () => {
  await prisma.publication.create({data:story(countingStory)});
  const daily = await newsEditionReport(now);
  const rows = await editionInspections(daily);
  const view = (data:typeof rows|null) => renderToStaticMarkup(createElement(EditionInspections,{rows:data,day:daily.date}));
  expect(view(rows)).toContain("/admin/growth/export?report=news-editions&amp;day=2026-12-20");
  expect(view([])).not.toContain("export?");
  expect(view(null)).not.toContain("export?");
});

it("explains both dice rules in all editions without requiring scripts", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(DiceLab,{locale}));
    expect(html.match(/data-result="hit"/g)).toHaveLength(6);
    expect(html.match(/data-result="past"/g)).toHaveLength(15);
    expect(html).toContain("21/36 − 15/36 = 6/36");
    expect(html).toContain("6/36 − 5/36 = 1/36");
    expect(html.match(/scope="row"/g)).toHaveLength(6);
    expect(html.match(/scope="col"/g)).toHaveLength(6);
  }
  expect(editionRevision("missouri-game-reconstructions", null)).toBe("2026-12-21");
});

it("includes the icon storage model, worked comparisons and source before hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(PixelLab, {locale}));
    expect(html.match(/<select/g)).toHaveLength(2);
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).toContain("256 × 2 ÷ 8 = 64");
    expect(html).toContain("32 × 32 × 2 ÷ 8 = 256");
    expect(html).toContain("16 × 16 × 4 ÷ 8 = 128");
    expect(html).toContain("https://www.w3.org/TR/png-3/#7Scanline");
  }
  expect(editionRevision("canada-computing-collections", null)).toBe("2026-12-21");
  expect(editionRevision("canada-computing-collections", "2026-12-22")).toBe("2026-12-22");
});

it("summarizes stored canonical decisions without counting failed, absent or empty records as agreement", async () => {
  await prisma.publication.create({data:story(countingStory)});
  const report = await newsEditionReport(now);
  const [match, conflict, failed, unknown] = report.articles;
  await prisma.seoUrlStatus.createMany({data:[match, conflict, failed, unknown].map(({path}, i) => ({
    path, url:SITE+path, inspectedAt:now, section:"news", verdict:i === 2 ? "ERROR" : "PASS",
    googleCanonical:i === 0 ? SITE+path : i === 3 ? null : SITE+"/private-reference",
  }))});
  const rows = await editionInspections(report);
  expect(rows.map(row => row.canonical)).toEqual(["same","different","unknown","unknown"]);
  const html = renderToStaticMarkup(createElement(EditionInspections,{rows}));
  expect(html).toContain("כתובת המהדורה נבחרה ב־1");
  expect(html).toContain("אין נתון על הבחירה ב־2");
  expect(html.match(/כתובת אחרת נבחרה ב־1/g)).toHaveLength(2);
  expect(html).not.toContain("private-reference");
  await prisma.seoUrlStatus.updateMany({where:{path:conflict.path},data:{inSitemap:false}});
  const updated = await editionInspections(report);
  expect(updated[1].canonical).toBe("unknown");
  expect(renderToStaticMarkup(createElement(EditionInspections,{rows:updated}))).not.toContain("פתחו את השפות המסומנות");
});

it("explains both delivery measures in the server HTML of each language", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(DeliveryLab, {locale})).replaceAll("<!-- -->", "");
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    for (const result of ["25 ÷ 5 = 5", "4/5 = 80%", "20 ÷ 5 = 4", "3/5 = 60%", "(2 + 2 + 3 + 6 + 12) ÷ 5 = 5"])
      expect(html).toContain(result);
  }
  expect(editionRevision("wisconsin-supplier-pitch", null)).toBe("2026-12-21");
  expect(editionRevision("wisconsin-supplier-pitch", "2026-12-22")).toBe("2026-12-22");
});

it("includes the library exception, three comparisons and worked examples before hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(LibraryLab, {locale}));
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html.match(/data-differs="true"/g)).toHaveLength(1);
    expect(html.match(/data-differs="false"/g)).toHaveLength(2);
    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(html).toContain('aria-live="polite"');
  }
  expect(editionRevision("ecu-plain-language-oversight", null)).toBe("2026-12-21");
  expect(editionRevision("ecu-plain-language-oversight", "2026-12-22")).toBe("2026-12-22");
});

it("limits the per-language canonical breakdown to current inspections with a current crawl", async () => {
  await prisma.publication.create({data:story(countingStory)});
  const rows = await editionInspections(await newsEditionReport(now));
  const current = { ...rows[0], group:"current" as const, timing:null, checked:now.toISOString(), crawl:now.toISOString() };
  const data = (["same","different","unknown"] as const).map((canonical,i) => ({
    ...current, path:"/news/example-"+i, canonical,
  }));
  const html = renderToStaticMarkup(createElement(EditionInspections, {rows:[
    ...data, {...current, group:"older", timing:"הבדיקה קדמה לעדכון המהדורה.", canonical:"different"}, rows[1],
  ]}));
  expect(html).toContain("בדיקה וסריקה עדכניות 3 מתוך 4");
  expect(html).toContain("כתובת תואמת 1 · כתובת שונה 1 · בחירה לא ידועה 1");
  expect(html).toContain("בדיקה וסריקה עדכניות 0 מתוך 1");
  expect(html).toContain("אין עדיין בדיקה וסריקה עדכניות בשפה זו");
});

it("shows the water survey limits and worked counterexample before hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(SurveyLab, {locale}));
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(html).toContain("35 / 55");
    expect(html).toContain("35–80");
    expect(html).toContain("44");
  }
  expect(editionRevision("groundwater-plan-representation", null)).toBe("2026-12-21");
  expect(editionRevision("groundwater-plan-representation", "2026-12-22")).toBe("2026-12-22");
});

it.each(LOCALES)("shows three original passages and a worked evidence check before hydration in %s", locale => {
  const html = renderToStaticMarkup(createElement(VoiceLab, {locale}));
  expect(html.match(/disabled=""/g)).toHaveLength(3);
  expect(html.match(/<option /g)).toHaveLength(12);
  expect(html.match(/<li>/g)).toHaveLength(3);
  expect(html.match(/<bdi>/g)).toHaveLength(3);
  expect(html).toContain({he:"יומן היציאות",en:"departure log",ar:"سجلّ المغادرة",ru:"журнал отправлений"}[locale]);
  expect(editionRevision("okuma-research-and-fiction", null)).toBe("2026-12-21");
});

it.each(LOCALES)("renders the day-three comparison and worked tie without scripting in %s", locale => {
  const html = renderToStaticMarkup(createElement(RateLab, {locale}));
  expect(html.match(/disabled=""/g)).toHaveLength(3);
  expect(html.match(/<li>/g)).toHaveLength(3);
  expect(html).toContain("6 / 20 = 30%");
  expect(html).toContain("8 / 40 = 20%");
  expect(html).toContain('<bdi dir="ltr">10</bdi>');
  expect(html).toContain("50%");
  expect(editionRevision("york-documentation-study", null)).toBe("2026-12-21");
});

it("shows the petition and log disagreement before hydration in each language", () => {
  const answers = {
    he: ["שלישי", "חמישי", "אין ערב משותף"],
    en: ["Tuesday", "Thursday", "No shared evening"],
    ar: ["الثلاثاء", "الخميس", "لا أمسية مشتركة"],
    ru: ["Вторник", "Четверг", "Нет общего вечера"],
  };
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(ArchiveLab, {locale}));
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(Array.from(html.matchAll(/<bdi>([^<]+)<\/bdi>/g), match => match[1])).toEqual(answers[locale]);
  }
  expect(editionRevision("fromkin-archive-proposals", null)).toBe("2026-12-21");
  expect(editionRevision("fromkin-archive-proposals", "2026-12-22")).toBe("2026-12-22");
});

it("renders a complete seven-day booking example and the zero versus pending case before hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(BookingLab, {locale}));
    expect(html.match(/disabled=""/g)).toHaveLength(3);
    expect(html.match(/<li>/g)).toHaveLength(3);
    expect(html).toContain("6 / 10");
    expect(html).toContain("60%");
    expect(html).toContain("55%");
    expect(html).toMatch(/\s0%/);
  }
  expect(editionRevision("york-first-customer-pilot", null)).toBe("2026-12-21");
  expect(editionRevision("york-first-customer-pilot", "2026-12-22")).toBe("2026-12-22");
});

it("shows only current published activities with a matching receipt and keeps pending validation distinct", async () => {
  const slug = "york-documentation-study";
  // A receipt on December 20 cannot acknowledge the December 21 activity.
  const now = new Date("2026-12-21T05:00:00Z");
  await prisma.publication.create({data: {...story(slug), publishedAt: now, updatedAt: now}});
  const report = await newsEditionReport(now);
  const rows = activityEditions.filter(row => row.path.endsWith("/"+slug));
  const { activities } = newsReceipts(JSON.stringify([
    rows[0].marker, catalogAck(rows[0].marker, 200, now),
    rows[1].marker, catalogAck(rows[1].marker, 202, now),
    catalogAck(rows[2].marker, 200, now), "https://example.org/private",
  ]));
  const html = renderToStaticMarkup(createElement(ActivitySubmissions,{report,rows:activities}));
  expect(html).toContain("אישורי IndexNow 1 מתוך 4 · ממתינים לאימות 1");
  expect(html).toContain("ממתין לאימות מפתח (202)");
  expect(html).toContain("התקבל (200)");
  expect(html).not.toMatch(/example.org|archive-lab/);
  expect(html.match(/#rate-lab/g)).toHaveLength(4);
  const unavailable = renderToStaticMarkup(createElement(ActivitySubmissions,{report,rows:null}));
  expect(unavailable).toContain('role="status"');
  expect(unavailable).not.toContain("מתוך");
  await prisma.publication.update({where:{slug}, data:{intro:"תיקון", updatedAt:now}});
  const current = await newsEditionReport(now);
  const changed = renderToStaticMarkup(createElement(ActivitySubmissions,{report:current,rows:activities}));
  expect(changed).toContain("אישורי IndexNow 1 מתוך 1");
  expect(changed).not.toContain("/en/news/");
  const later = {...current,articles:current.articles.map(a=>({...a,updated:"2026-12-22T00:00:00Z"}))};
  const outdated = renderToStaticMarkup(createElement(ActivitySubmissions,{report:later,rows:activities}));
  expect(outdated).not.toContain("#rate-lab");
  expect(outdated).toContain("מהדורות לבדיקה חוזרת · 1");
  expect(outdated).not.toContain("אישורי IndexNow");
  const mixed = {...report,articles:report.articles.map((a,i)=>i ? a : {...a,revised:null})};
  const some = renderToStaticMarkup(createElement(ActivitySubmissions,{report:mixed,rows:activities}));
  expect(some).toContain("מהדורות לבדיקה חוזרת · 1");
  expect(some.match(/#rate-lab/g)).toHaveLength(3);
});

it("moves activity receipts into the preceding week at Israel midnight and expires them after seven full days", async () => {
  const slug = "okuma-research-and-fiction";
  const publishedAt = new Date("2026-12-21T21:55:00Z");
  const sent = new Date("2026-12-21T21:58:00Z");
  await prisma.publication.create({data: {...story(slug), publishedAt, updatedAt: publishedAt}});
  const items = activityEditions.filter(row => row.anchor === "voice-lab");
  const { activities: rows } = newsReceipts(JSON.stringify([
    items[0].marker, catalogAck(items[0].marker, 200, sent),
    items[1].marker, catalogAck(items[1].marker, 202, sent),
  ]));
  async function panel(when: string) {
    const report = await newsEditionReport(new Date(when));
    return renderToStaticMarkup(createElement(ActivitySubmissions,{report,rows}));
  }
  expect(await panel("2026-12-21T21:59:59Z")).toContain("בכתבות היום · אישורי IndexNow 1 מתוך 4 · ממתינים לאימות 1");
  const midnight = await panel("2026-12-21T22:00:00Z");
  expect(midnight).toContain("בשבעת הימים המלאים הקודמים · אישורי IndexNow 1 מתוך 4 · ממתינים לאימות 1");
  expect(midnight).toContain("התקבלו 1 · ממתינים לאימות מפתח 1 · ללא אישור עדכני 2");
  expect(midnight).toContain("התקבלו 0 מתוך 1 · ממתינים לאימות מפתח 1");
  expect(midnight.match(/ללא אישור שמור 1/g)).toHaveLength(2);
  expect(midnight.match(/#voice-lab/g)).toHaveLength(4);
  expect(midnight).toContain("21/12/2026");
  expect(await panel("2026-12-28T21:59:59Z")).toContain("#voice-lab");
  expect(await panel("2026-12-28T22:00:00Z")).not.toContain("#voice-lab");
  await prisma.publication.update({where:{slug},data:{intro:"תיקון",updatedAt:new Date(+sent + 1)}});
  const revised = await panel("2026-12-21T22:00:00Z");
  expect(revised).toContain("אישורי IndexNow 0 מתוך 1");
  expect(revised).toContain("האישור קדם לעדכון המהדורה");
  expect(revised).toContain("התקבלו 0 מתוך 1 · אישור קודם לעדכון 1");
  expect(revised).not.toContain("/en/news/");
  await prisma.publication.update({where:{slug},data:{status:"DRAFT",updatedAt:sent}});
  expect(await panel("2026-12-21T22:00:00Z")).not.toContain("#voice-lab");
});

it("shows a complete concert budget with worked rounding and a capacity challenge before hydration", () => {
  for (const locale of LOCALES) {
    const html = renderToStaticMarkup(createElement(TourBudget, {locale}));
    expect(html.match(/disabled=""/g)).toHaveLength(4);
    expect(html).toContain("54 × 15 = 810");
    expect(html).toContain("600 + 54 × 4 = 816");
    expect(html).toContain("600 ÷ 11⌉ = 55");
    expect(html).toContain("816 − 810 = 6");
    expect(html).toContain("605");
    expect(html).toContain("594");
  }
  expect(editionRevision("boise-music-tour-budget",null)).toBe("2026-12-22");
  expect(editionRevision("boise-music-tour-budget","2026-12-23")).toBe("2026-12-23");
});

it("separates publication and translation gaps without double counting", async () => {
  expect(weeklyCompletion([
    {published: 12, complete: 11}, {published: 10, complete: 9},
    {published: 7, complete: 5}, {published: 0, complete: 0},
  ])).toEqual({daysMet:1, missingStories:13, incompleteStories:3});
  const row = story("carolina-award-average-bound");
  await prisma.publication.createMany({data: [
    row, { ...row, slug: "awaiting-review", publishedAt: new Date(+now - 86400000) },
  ]});
  const report = await newsEditionReport(now);
  expect(report.outstanding).toBe(3);
  expect(report.completion).toEqual({daysMet:0, missingStories:69, incompleteStories:1});
  const html = renderToStaticMarkup(createElement(PreviousEditions,{report}));
  expect(html).toContain("69 לא פורסמו ו־1 פורסמו");
  expect(html).toContain("ימים ללא פרסום 6 · חסרו 60 כתבות");
  expect(html).toContain("ימים עם פרסום חלקי 1 · חסרו 9 כתבות");
  expect(html.match(/· פורסמו 0 · חסרו 10/g)).toHaveLength(6);
  expect(html).toContain("· פורסמו 1 · חסרו 9");
});

it.each(LOCALES)("renders the grant threshold and both dated catalog links in %s", async locale => {
  const {GrantLab} = await import("../src/components/editorial/GrantLab");
  const html = renderToStaticMarkup(createElement(GrantLab,{locale}));
  expect(html).toContain('id="grant-lab"');
  expect(html).toContain(locale === "ru" ? "11 × 12,36 = 135,96" : "11 × 12.36 = 135.96");
  expect(html).toContain("141");
  for (const anchor of ["grant-lab", "midnight-lab"]) {
    expect(activityEditions.find(item => item.locale === locale && item.anchor === anchor)?.date)
      .toBe(anchor === "grant-lab" ? "2026-12-27T07:33:01.109Z" : "2026-12-27");
  }
});

it("orders publication, lesson, provider acknowledgements and same-day corrections", async () => {
  const slug = "carolina-award-average-bound";
  const before = "2026-12-27T06:39:39.246Z";
  const lesson = "2026-12-27T07:33:01.109Z";
  const after = "2026-12-27T08:00:00.000Z";
  const revised = editionRevision(slug, "2026-12-27");
  expect(modifiedDate(new Date(before), revised)).toBe(lesson);
  expect(modifiedDate(new Date(after), revised)).toBe(after);
  expect(modifiedDate(new Date(before), "2026-12-27")).toBe(before);
  const publishedAt = new Date(before);
  await prisma.publication.create({data: {...story(slug), publishedAt, updatedAt: publishedAt}});
  const report = await newsEditionReport(new Date(after));
  expect(report.articles).toHaveLength(4);
  for (const item of report.articles) {
    expect(editionTiming(item, after, before)).toContain("הסריקה האחרונה קדמה");
    expect(editionTiming(item, after, lesson)).toBeNull();
  }
  const render = (time: string) => renderToStaticMarkup(createElement(ActivitySubmissions, {
    report, rows: activityEditions.map(row => ({...row, ack: {time, status: 200 as const}})),
  }));
  expect(render(before)).toContain("אישורי IndexNow 0 מתוך 4");
  expect(render(after)).toContain("אישורי IndexNow 4 מתוך 4");
});

it("distinguishes originals without a translation record from stale editions without exposing their text", async () => {
  const row = story("marquette-views-users-sessions");
  await prisma.publication.createMany({ data: [
    { ...row, slug: "first-translation" },
    { ...row, title: "תיקון לכותרת" },
    { ...row, slug: "held-translation", status: "DRAFT" },
  ] });
  const report = await newsEditionReport(now);
  expect(report.gaps.map(g => [g.slug,g.needsReview])).toEqual([
    ["first-translation",false], [row.slug,true],
  ]);
  expect(report.missingCopies).toBe(6);
  expect(report.articles.map(a => a.locale)).toEqual(["he","he"]);
});

it("links translation work to the oldest affected Jerusalem day and excludes drafts and today", async () => {
  const row = story("milwaukee-credentials-count");
  const publishedAt = new Date("2026-12-16T22:00Z");
  await prisma.publication.createMany({ data: [
    { ...row, publishedAt, slug: "initial-copy" },
    { ...row, publishedAt: new Date("2026-12-19T16:00Z"), intro: "תיקון" },
    { ...row, slug: "current-copy" },
    { ...row, publishedAt, slug: "future-copy", status: "DRAFT" },
  ] });
  const report = await newsEditionReport(now);
  expect(report.outstanding).toBe(6);
  const html = renderToStaticMarkup(createElement(PreviousEditions, { report }));
  expect(html.match(/לתרגום ראשוני 1 · להשוואה לאחר עדכון 1/g)).toHaveLength(3);
  expect(html.match(/href="#news-editions-2026-12-17"/g)).toHaveLength(3);
  expect(html).toContain('<summary id="news-editions-2026-12-17">');
  expect(html).not.toContain("future-copy");
  expect(html).not.toContain("current-copy");
  expect(renderToStaticMarkup(createElement(PreviousEditions, {
    report: await newsEditionReport(new Date("2027-01-01T12:00Z")),
  }))).not.toContain("משימות תרגום לפי שפה");
});

it("keeps the story cap closed while a first translation and a correction are outstanding", async () => {
  const changed = story("leeds-winter-study-access");
  const slugs = [
    "carolina-award-average-bound",
    "georgia-grow-back-campus-design",
    "marquette-campus-maintenance-window",
    "marquette-king-service-series",
    "marquette-views-users-sessions",
    "milgo-registration-application-window",
    "milwaukee-credentials-count",
    "science-fair-alumni-grid-questions",
  ];
  await prisma.publication.createMany({data: [
    ...slugs.map(story),
    { ...changed, intro: "תיקון לפרסום" },
    { ...changed, slug: "awaiting-translation" },
  ]});
  const report = await newsEditionReport(now);
  const html = renderToStaticMarkup(createElement(DailyEditions, {report}));
  expect(report.published).toBe(10);
  expect(html).toContain("מכסת הכתבות להיום מלאה");
  expect(html).toContain("השלימו 6 תרגומים עבור 2 כתבות קיימות");
  expect(html).toContain("לתרגום ראשון 3 · לבדיקה לאחר שינוי במקור 3");
  expect(html.match(/תרגומים להשלמה בכתבות קיימות 2/g)).toHaveLength(3);
  expect(html.match(/תרגום ראשון 1 · בדיקה לאחר תיקון 1/g)).toHaveLength(3);
  expect(html).not.toContain("תיקון לפרסום");
});

it("shows actual capacity on a quiet day without inventing translation work", async () => {
  const html = renderToStaticMarkup(createElement(DailyEditions, {report:await newsEditionReport(now)}));
  expect(html).toContain("מקומות פנויים עד לתקרה היומית 10");
  expect(html).not.toContain("תחילה השלימו");
  expect(html).not.toContain("זמינות בארבע השפות");
});

it("separates undated catalog checks from confirmed post-revision crawls", () => {
  const date = "2026-12-27", morning = date+"T08:00:00.000Z", noon = date+"T12:00:00.000Z";
  const next = "2026-12-28T02:00:00.000Z";
  expect(catalogTiming(date, next, noon)).toBe("unknown");
  expect(catalogTiming(date, next, next)).toBe("current");
  expect(catalogTiming(noon, next, morning)).toBe("older");
  expect(catalogTiming(morning, next, noon)).toBe("current");
  expect(catalogTiming(date, next, null)).toBe("unknown");
  expect(catalogTiming(undefined, next, noon)).toBe("unknown");
  expect(catalogTiming(morning, noon, next)).toBe("unknown");
});

it("keeps impossible crawl chronology out of the current edition totals", async () => {
  await prisma.publication.create({data:story(countingStory)});
  const report = await newsEditionReport(now);
  const article = report.articles[0];
  const path = article.path;
  const checked = new Date(+now + 60000);
  const later = new Date(+checked + 1000);
  await prisma.seoUrlStatus.create({data:{section:"news", url:SITE+path, path,
    inspectedAt:checked, lastCrawlAt:later, verdict:"PASS", googleCanonical:SITE+path}});
  const rows = await editionInspections(report);
  expect(rows.find(row => row.path === path)).toMatchObject({group:"unknown", crawl:later.toISOString()});
  expect(renderToStaticMarkup(createElement(EditionInspections,{rows}))).toContain("מועד הסריקה מאוחר ממועד הבדיקה");
  expect(editionTiming({...article, updated:checked.toISOString(), revised:null},
    checked.toISOString(), checked.toISOString())).toBeNull();
});

it("counts each story once and separates missing editions from incomplete inspection evidence", async () => {
  await prisma.publication.createMany({data:[story(countingStory),{...story("three-summers-data-evidence"),intro:"תיקון"}]});
  const report = await newsEditionReport(now);
  expect(report.articles).toHaveLength(5);
  const paths = report.articles.map(row => row.path);
  const at = new Date(Math.max(...report.articles.map(r=>Date.parse(r.updated)),+now) + 86400000);
  await prisma.seoUrlStatus.createMany({data:paths.map(path => ({
    path, url:SITE+path, section:"news", inspectedAt:at, lastCrawlAt:at, verdict:"PASS",
  }))});
  const view = async () => renderToStaticMarkup(createElement(EditionInspections, {rows:await editionInspections(report)}));
  const html = await view();
  expect(html).toContain("<strong>1 מתוך 2</strong>");
  expect(html).toContain("חסרה מהדורה");
  expect(html).not.toContain("ממתינים לבדיקה ולסריקה");
  await prisma.seoUrlStatus.updateMany({where:{path:"/en/news/"+countingStory},data:{verdict:"ERROR"}});
  const retry = await view();
  expect(retry).toContain("<strong>0 מתוך 2</strong>");
  expect(retry).toContain("ממתינים לבדיקה ולסריקה");
});

it("requires a current PASS on each edition's own URL for a four-language indexing confirmation", async () => {
  await prisma.publication.create({data:story(countingStory)});
  const report = await newsEditionReport(now);
  const at = new Date(Math.max(...report.articles.map(r => Date.parse(r.updated)), +now) + 86400000);
  await prisma.seoUrlStatus.createMany({data:report.articles.map(({path}) => ({
    path, url:SITE+path, section:"news", inspectedAt:at, lastCrawlAt:at,
    googleCanonical:SITE+path, verdict:"PASS", coverageState:"Submitted and indexed",
  }))});
  const view = async () => renderToStaticMarkup(createElement(EditionInspections, {rows:await editionInspections(report)}));
  const heading = "אישור הכללה באינדקס בכל ארבע השפות · <strong>";
  expect(await view()).toContain(heading+"1 מתוך 1");
  const path = "/ru/news/"+countingStory;
  for (const data of [
    {googleCanonical:SITE+"/private-test"},
    {googleCanonical:null},
    {googleCanonical:SITE+path, verdict:"NEUTRAL"},
    {verdict:"ERROR"},
    {verdict:"PASS", lastCrawlAt:new Date(0)},
  ]) {
    await prisma.seoUrlStatus.updateMany({where:{path},data});
    const html = await view();
    expect(html).toContain(heading+"0 מתוך 1");
    expect(html).not.toContain("private-test");
    expect(html.includes("בדיקות עדכניות ללא אישור")).toBe(data.verdict !== "ERROR" && !("lastCrawlAt" in data));
  }
});

it("limits the four-language streak to completed dates and separates the last shortfall", () => {
  const days = [10, 10, 6, 0, 10, 10, 10].map((complete, index) => ({
    date: "2026-12-" + (28 - index), complete, published: index === 2 ? 9 : complete,
  }));
  expect(editionStreak(days)).toEqual({
    current: 2, longest: 3,
    interruption: { date: "2026-12-26", originals: 1, translations: 3 },
  });
  expect(editionStreak(days.slice(3))).toMatchObject({
    current: 0, interruption: { originals: 10, translations: 0 },
  });
  expect(editionStreak([{ date: "2026-12-28", published: 12, complete: 9 }]))
    .toMatchObject({ interruption: { originals: 0, translations: 1 } });
  expect(editionStreak(days.slice(4))).toEqual({ current: 3, longest: 3, interruption: null });
});

it("counts current HTTP 200 catalog receipts separately from pending and stale receipts", () => {
  const date = "2026-12-29T00:00:00.000Z";
  const stale = "2026-12-28T23:59:59.999Z";
  const rows = catalogReceipts(null).map((row, i) => ({
    ...row, date,
    ack: i === 3 ? null : {time: i === 2 ? stale : date, status: i === 1 ? 202 : 200},
  }));
  const report = renderToStaticMarkup(createElement(CatalogSubmissions, {rows}));
  expect(report).toContain("התקבלו 1 מתוך 4");
  expect(report).toContain("ממתינים לאימות מפתח 1 · ללא אישור עדכני 2");
  expect(report.match(/אין אישור שמור/g)).toHaveLength(1);
  expect(report).toContain("האישור השמור התקבל לפני העדכון");
  expect(report).toContain('dateTime="' + stale + '"');
});

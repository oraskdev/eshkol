import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import art from "../content/news/art/versions.json";
import editions from "../content/news/editions.json";
import originals from "../content/news/education-notices.json";
import skywatch from "./fixtures/skywatch-december-2026.json";
import { prisma } from "../src/lib/db";
import { mapXML, xml } from "../src/lib/editorial/feeds";
import { newsAuthor, newsCopy, publicationVariants, editionsFor } from "../src/lib/editorial/news-editions";
import { storyImage } from "../src/lib/editorial/images";
import { localePath } from "../src/lib/i18n/config";
import { SITE } from "../src/lib/public-site";

afterEach(() => vi.restoreAllMocks());
const rows = [...originals, skywatch].filter(row => Object.hasOwn(editions, row.slug));
const when = new Date("2026-12-14T19:00:00Z");
const batch = rows.map(r=>({...r,channel:"news",publishedAt:when,updatedAt:when}));

it("ties the four editions to one reviewed report and one byline", () => {
  expect(newsAuthor).toEqual("KitaAlef Team");
  expect(new Set(rows.map(r=>r.url)).size).toBe(Object.keys(editions).length);
  expect(rows.length).toBeGreaterThanOrEqual(10);
  for (const row of batch) {
    const copy = editionsFor(row)!;
    expect(copy, row.slug).toBeTruthy();
    expect(publicationVariants(row)).toHaveLength(4);
    for (const lang of ["en","ar","ru"] as const) {
      const item = newsCopy(row,lang)!;
      const letters = {en:/[a-z]/i,ar:/\p{Script=Arabic}/u,ru:/\p{Script=Cyrillic}/u}[lang];
      expect(item.sections.length).toBeGreaterThanOrEqual(2);
      for (const part of [item.title,item.intro,...item.sections.flatMap(s=>[s.heading,s.text])]) {
        expect(part).toMatch(letters);
        expect(part).not.toMatch(/[<>]|\p{Script=Hebrew}/u);
      }
      expect(item.url).toBe(row.url);
    }
  }
});

it("withdraws stale editions when an editor corrects the original", () => {
  const first=batch[0];
  for (const change of [{title:"corrected"},{intro:"corrected"},{sections:[]},{slug:"constructor"}]) {
    const updated={...first,...change};
    expect(newsCopy(updated,"ar")).toBeNull();
    expect(newsCopy(updated,"he")).toBe(updated);
    expect(publicationVariants(updated).map(x=>x.language)).toEqual(["he"]);
  }
  expect(publicationVariants({...first,channel:"magazine"})).toHaveLength(1);
});

it("serves reviewed art through the versioned publication gate", () => {
  for(const [slug,rev] of Object.entries(art)) {
    expect(rev).toMatch(/^c\d+$/);
    expect(storyImage(slug,"wide")).toBe("/media/editorial/"+slug+"/wide.webp?v="+rev);
    const svg=readFileSync("content/news/art/"+slug+".svg","utf8");
    expect(svg).not.toMatch(/script|href|foreignObject/i);
  }
});

it("retains published dates and localized titles in the 48-hour news feed", async () => {
  const query = vi.spyOn(prisma.publication,"findMany").mockResolvedValue(batch as never);
  const body = await (await mapXML("recent-news",when)).text();
  expect(query).toHaveBeenCalledWith(expect.objectContaining({where:{
    channel:"news",status:"PUBLISHED",publishedAt:{lte:when,gte:new Date(+when-48*3600000)}
  }}));
  for(const r of batch.slice(0,10)) for(const item of publicationVariants(r)) {
    const link = SITE + localePath(item.language,"/news/"+r.slug);
    const entry=body.split("<loc>"+link+"</loc>")[1].split("</url>")[0];
    expect(entry).toContain("<news:title>"+xml(item.title)+"</news:title>");
    expect(entry).toContain("<news:language>"+item.language+"</news:language>");
    expect(entry).toContain(when.toISOString());
  }
});

it("keeps the December 13 census lesson with its three translations and revised cover", () => {
  const row = batch.find(r => r.slug === "library-of-congress-census-punch-cards")!;
  const copies = publicationVariants(row);
  expect(copies).toHaveLength(4);
  for (const item of copies) {
    expect(item.revised).toBe("2026-12-20");
    expect(newsCopy(row,item.language)!.sections).toHaveLength(3);
  }
  expect(publicationVariants({...row, intro:"correction"})).toHaveLength(1);
});

it("links all reviewed news editions in both directions and drops alternates on correction", async () => {
  const row = batch[0];
  const query = vi.spyOn(prisma.publication, "findMany").mockResolvedValue([row] as never);
  const body = await (await mapXML("news", when)).text();
  const path = "/news/" + row.slug;
  for (const language of ["he", "ar", "en", "ru"] as const) {
    const entry = body.split("<loc>" + SITE + localePath(language, path) + "</loc>")[1].split("</url>")[0];
    for (const alternate of ["he", "ar", "en", "ru", "x-default"] as const) {
      const expected = SITE + localePath(alternate === "x-default" ? "he" : alternate, path);
      expect(entry).toContain('hreflang="' + alternate + '" href="' + expected + '"');
    }
  }
  query.mockResolvedValue([{ ...row, intro: row.intro + " updated" }] as never);
  const corrected = await (await mapXML("news", when)).text();
  expect(corrected).toContain("<loc>" + SITE + path + "</loc>");
  expect(corrected).not.toMatch(/hreflang|\/(en|ru|ar)\/news\//);
});

it("keeps the archived sky guide tied to the verified Hebrew copy and its original date", () => {
  const guide = { ...skywatch, channel: "news", publishedAt: new Date("2026-12-03T15:19:37.199Z") };
  const variants = publicationVariants(guide);
  expect(variants).toHaveLength(4);
  for (const item of variants) {
    expect(item.revised).toBe("2026-12-27");
    expect(newsCopy(guide, item.language)?.publishedAt).toEqual(guide.publishedAt);
    expect(newsCopy(guide, item.language)?.sections).toHaveLength(3);
  }
  expect(editionsFor({ ...guide, title: guide.title + "!" })).toBeNull();
});

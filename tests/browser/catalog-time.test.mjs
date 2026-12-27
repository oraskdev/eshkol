import { test, vi, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { writeFileSync } from "node:fs";
import { newsInspections, catalogTiming } from "../../src/lib/growth/news-inspections";
import { CatalogInspections } from "../../src/app/(national)/admin/growth/NewsWindow";
import { SITE } from "../../src/lib/public-site";

vi.mock("server-only",()=>({}));
vi.mock("@/lib/db",()=>({prisma:{}}));

test("catalog checks distinguish failed, uncertain, current and earlier crawls",async()=>{
 const date="2026-12-27", noon=date+"T12:00:00.000Z", morning=date+"T08:00:00.000Z", next="2026-12-28T02:00:00.000Z";
 expect(catalogTiming(date,next,noon)).toBe("unknown");
 expect(catalogTiming(date,next,next)).toBe("current");
 expect(catalogTiming(noon,next,morning)).toBe("older");
 expect(catalogTiming(morning,next,noon)).toBe("current");
 expect(catalogTiming(date,next,null)).toBe("unknown");
 expect(catalogTiming(undefined,next,noon)).toBe("unknown");
 expect(catalogTiming(morning,noon,next)).toBe("unknown");
 const results=await newsInspections({seoUrlStatus:{findMany:async()=>["/news","/en/news","/ar/news","/ru/news"].map((path,i)=>({
  url:SITE+path,verdict:i===0?"ERROR":"PASS",coverageState:"Submitted and indexed",googleCanonical:i===0?"https://example.invalid/private":SITE+path,
  inspectedAt:new Date(next),lastCrawlAt:new Date([morning,noon,next,"2026-12-25T00:00:00Z"][i])
 }))}});
 const render=rows=>renderToStaticMarkup(createElement(CatalogInspections,{rows}));
 const html=render(results);
 writeFileSync("synthetic-catalog.html",html);
 expect(results.find(r=>r.locale==="he").result).toMatchObject({group:"failed",older:false,crawl:null});
 expect(results.map(x=>x.result.group).sort()).toEqual(["current","failed","older","unknown"]);
 expect(html).not.toContain("example.invalid");
 expect(render(null)).toContain('role="status"');
});

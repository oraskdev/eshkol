// Initialize the same async storage Next uses before loading its route matcher.
import "next/dist/server/node-environment-baseline";
import { it, expect } from "vitest";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import config from "../next.config";
import editions from "../content/news/editions.json";
import { LOCALE_PREFIXES } from "../src/lib/i18n/config";

it("overrides the locale default only for reviewed news and the published art route", async () => {
  const rules = await config.headers!();
  const [slug] = Object.keys(editions);
  // Run Next's matcher on each type of path, including the default-deny cases.
  async function robots(path:string) {
    const response = await unstable_getResponseFromNextConfig({
      url:"https://kitaalef.com"+path, nextConfig:{ headers: async () => rules },
    });
    return response.headers.get("x-robots-tag");
  }
  for(const prefix of ["", ...LOCALE_PREFIXES]) {
    expect(await robots(prefix+"/news")).toMatch(/^index,/);
    expect(await robots(prefix+"/news?q=ticket")).toBe("noindex, follow");
  }
  for (const path of ["/magazine?q=ticket", "/magazine/category/enrichment?q=a&q=b",
    "/calculators?q=tax", "/tools?q=time", "/worksheets?level=basic",
    "/learn?kind=lesson", "/teachers?band=1", "/calendars?institution=huji",
    "/calendars?through=2026-12-20"]) {
    expect(await robots(path), path).toBe("noindex, follow");
  }
  expect(await robots("/learn?page=2&utm_source=family")).toMatch(/^index,/);
  for(const prefix of LOCALE_PREFIXES) {
    for(const key of Object.keys(editions)) {
      const route = prefix+"/news/"+key;
      expect(rules.find(r=>r.source===route)?.headers).toContainEqual({
        key:"X-Robots-Tag", value:"index, follow, max-image-preview:large",
      });
    }
    expect(await robots(prefix+"/news/"+slug)).toMatch(/^index, follow, max-image-preview:large$/);
  }
  expect(await robots("/media/editorial/"+slug+"/wide.webp?v=c3")).toMatch(/^index,/);
  for(const path of ["/ru/news/untranslated","/en/admin/growth","/media/private/file.webp","/api/learning/file","/api/learning/preview/ws-fair-share-workshop"]) {
    expect(await robots(path),path).toMatch(/^noindex,/);
  }
}, 30000);

import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const price = "hechinger-school-insurance-percent";
const campus = "hechinger-institution-campus-count";
const queries = {
  he: "אחוזים הפוכים", ar: "النسبة المئوية العكسية",
  en: "Reverse percentages", ru: "Обратные проценты",
};

export async function checkNewsHeadlines(browser, base) {
  const origin = new URL(base).origin;
  assert.ok(["localhost", "127.0.0.1", "kitaalef.com"].includes(new URL(origin).hostname));
  const ctx = await browser.newContext({serviceWorkers:"block", reducedMotion:"reduce"});
  try {
    await ctx.addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    const page = await ctx.newPage();
    await page.route("**/*", route => route.request().method() === "GET" &&
      route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    for (const [lang, query] of Object.entries(queries)) {
      const path = (lang === "he" ? "" : "/" + lang) + "/news";
      const target = path + "/" + price + "#original-price";
      await page.setViewportSize({width:320,height:660});
      const res = await page.goto(origin + path, {waitUntil:"domcontentloaded"});
      assert.equal(res.status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const jump = page.locator('a[href="#news-activities"]');
      await jump.press("Enter");
      await page.locator("#news-activities:target").waitFor();
      const lesson = page.locator('section[aria-labelledby="headline-evidence"]');
      assert.deepEqual(await lesson.locator("a").evaluateAll(els => els.map(a => a.getAttribute("href"))),
        [target,path+"/"+campus+"#campus-lab"]);
      assert.equal(await lesson.evaluate(el => el.closest("[lang]").lang),lang);
      for (const tag of ["SUMMARY","A","SUMMARY","A"]) {
        await page.keyboard.press("Tab");
        await page.waitForFunction(expected => {
          const el = document.activeElement;
          if (el.tagName !== expected || !el.closest('[aria-labelledby="headline-evidence"]')) return false;
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
        }, tag, { timeout: 5000 });
        if (tag === "SUMMARY") await page.keyboard.press("Enter");
      }
      assert.equal(await lesson.locator("details[open]").count(),2);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:850});
        assert.ok(await lesson.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("summary,a")).every(n => n.getBoundingClientRect().height >= 44)));
      }
      // The isolated lesson print omits the site navigation. Also check the whole page.
      await page.setViewportSize({ width: 794, height: 1123 });
      const dock = page.locator(".portal-dock");
      assert.ok(await dock.isVisible());
      await page.emulateMedia({ media: "print" });
      try {
        assert.ok(await dock.isHidden(), "A4 output must not overlay the article with mobile navigation");
        assert.ok(await lesson.isVisible());
      } finally {
        await page.emulateMedia({ media: "screen" });
      }
      const text = await printActivity(ctx,lesson);
      for (const n of ["72","120","60"]) assert.ok(text.includes(n));
      await page.setViewportSize({width:320,height:850});
      await page.locator('a[href="#news-skills"]').press("Enter");
      await page.locator("#news-skills:target").waitFor();
      const group = page.locator('section[aria-labelledby="news-skills"] > details').first();
      const skill = {he:"אחוזים ותקציב",en:"Percentages and budgets",ar:"النسب المئوية والميزانية",ru:"Проценты и бюджет"}[lang];
      assert.ok((await group.locator("summary").first().innerText()).includes(skill));
      await group.locator("summary").first().press("Enter");
      await group.locator("details summary").press("Enter");
      assert.match(await group.locator("details p").innerText(), /100/);
      assert.equal(await group.locator("a").first().getAttribute("href"),target);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:850});
        assert.ok(await group.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          Array.from(el.querySelectorAll("summary,a")).every(n => n.getBoundingClientRect().height >= 44)));
      }
      const print = await printActivity(ctx,group);
      assert.ok(print.includes("100") && print.includes("80"));
      const bySkill = await page.goto(origin+path+"?q="+encodeURIComponent(skill),{waitUntil:"domcontentloaded"});
      assert.equal(bySkill.status(),200);
      assert.equal(await page.locator('section[aria-labelledby="news-activities"] a[href="'+target+'"]').count(),1);
      assert.equal(await page.locator("#news-skills").count(),0);
      await page.setViewportSize({width:320,height:850});
      const search = await page.goto(origin+path+"?q="+encodeURIComponent(query),{waitUntil:"domcontentloaded"});
      assert.equal(search.status(),200);
      const robots = await page.locator('meta[name="robots"]').evaluateAll(els=>els.map(el=>el.content));
      assert.match([search.headers()["x-robots-tag"],...robots].join(" "),/noindex/i);
      assert.equal(await lesson.count(),0);
      const links = page.locator('section[aria-labelledby="news-activities"] a');
      assert.equal(await links.count(),1);
      assert.equal(await links.first().getAttribute("href"),target);
      assert.equal(await page.locator('.story-card[href="'+path+'/'+price+'"]').count(),1);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await links.first().press("Enter");
      await page.waitForURL(origin+target);
      await page.locator("#original-price:target").waitFor();
      console.log("Headline evidence",lang,"two solutions, keyboard, 5 widths, A4 and filtered activity passed");
    }
  } finally { await ctx.close(); }
}

export function verifyNewsHeadlines(browser,base,db) {
  return withNewsFixture(browser,base,db,price,() =>
    withNewsFixture(browser,base,db,campus,checkNewsHeadlines));
}

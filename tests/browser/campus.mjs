import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const slug = "hechinger-institution-campus-count";
const qualifiers = {
  he: ["לא ידוע", "לפחות"], en: ["unknown", "at least"],
  ar: ["غير معروف", "على الأقل"], ru: ["неизвестно", "не менее"],
};

export async function checkCampus(browser, base) {
  const origin = new URL(base).origin;
  assert.ok(["localhost", "127.0.0.1", "kitaalef.com"].includes(new URL(origin).hostname));
  const context = await browser.newContext({ serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await context.addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") && route.request().method() === "GET" ? route.continue() : route.abort());
    for (const lang of ["he", "ar", "en", "ru"]) {
      const path = (lang === "he" ? "" : "/" + lang) + "/news/" + slug;
      const response = await page.goto(origin + path, {waitUntil:"domcontentloaded"});
      assert.equal(response.status(), 200, path);
      const lab = page.locator("#campus-lab");
      const boxes = lab.getByRole("checkbox");
      await lab.locator("input:enabled").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      assert.equal(await boxes.count(),5);
      const check = async mask => {
        const [unknown,minimum] = qualifiers[lang];
        const known = (mask&1?84:0)+(mask&2?36:0)+(mask&8?65:0)+(mask&16?48:0);
        const students = mask === 4 ? unknown : (mask&4 ? minimum+" " : "") + known;
        const schools = Number((mask&7)===7) + Number((mask&24)===24);
        assert.deepEqual(await lab.locator("output bdi").allTextContents(),
          [String(mask.toString(2).split("1").length-1),String(schools),students]);
      };
      await check(11);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:850});
        await boxes.nth(3).press("Space");
        await boxes.nth(2).press("Space");
        await check(7);
        await lab.locator("summary").press("Enter");
        assert.equal(await lab.locator("details[open]").count(),1);
        assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("label")).every(b => b.getBoundingClientRect().height >= 44)));
        if (width === 320) {
          const text = await printActivity(context, lab);
          assert.match(text,/120/);
          assert.match(text,/65/);
        }
        await lab.locator("summary").press("Enter");
        await boxes.nth(2).press("Space");
        await boxes.nth(3).press("Space");
        await check(11);
      }
      // Toggle one site per step through all five-bit combinations.
      let previous = 11;
      for (let i=0; i<32; i++) {
        const mask = 11 ^ i ^ (i >> 1);
        if (i) await boxes.nth(Math.log2(previous ^ mask)).press("Space");
        await check(mask);
        previous = mask;
      }
      console.log("Campuses",lang,"32 combinations, 5 widths, keyboard and A4 passed");
    }
  } finally { await context.close(); }
}

export function verifyCampus(browser, base, db) {
  return withNewsFixture(browser, base, db, slug, checkCampus);
}

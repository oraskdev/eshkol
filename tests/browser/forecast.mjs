import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const slug = "exeter-contrail-prediction";
const langs = ["he", "ar", "en", "ru"];

export async function checkForecast(browser, base) {
  const origin = new URL(base).origin;
  assert.ok(["localhost", "127.0.0.1", "kitaalef.com"].includes(new URL(origin).hostname));
  const context = await browser.newContext({ serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") && route.request().method() === "GET" ? route.continue() : route.abort());
    for (const lang of langs) {
      const path = (lang === "he" ? "" : "/" + lang) + "/news/" + slug;
      const url = origin + path;
      const response = await page.goto(url, {waitUntil: "domcontentloaded"});
      assert.equal(response.status(), 200, path);
      const lab = page.locator("#forecast-lab");
      await lab.locator("fieldset:enabled").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      const choices = lab.getByRole("radio");
      assert.equal(await choices.count(), 3);
      // Count distinct flights independently of the component's table formulas.
      const check = async missed => {
        const predicted = [1,2,3,4];
        const observed = [1,2,3,...[5,6,7].slice(0,missed)];
        const hits = observed.filter(n => predicted.includes(n)).length;
        const expected = [hits, predicted.length - hits, missed, 10 - predicted.length - missed];
        assert.deepEqual(await lab.locator("tbody td").allTextContents(), expected.map(String));
        assert.deepEqual(await lab.locator("output bdi").allTextContents(),
          [predicted, observed].map(list => hits + " / " + list.length + " = " + hits * 100 / list.length + "%"));
      };
      for (const width of [320, 390, 430, 768, 1440]) {
        await page.setViewportSize({width, height: 800});
        await check(2);
        await choices.nth(1).focus();
        await page.keyboard.press("ArrowUp");
        await check(0);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await check(3);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        assert.equal(await lab.locator("details[open]").count(), 1);
        assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("label")).every(l => l.getBoundingClientRect().height >= 44)));
        if (width === 320) {
          const text = await printActivity(context, lab);
          assert.match(text,/75%/);
          assert.match(text,/50%/);
        }
        await lab.locator("summary").focus();
        await page.keyboard.press("Enter");
        await choices.nth(1).check();
      }
      console.log("Forecast", lang, "5 widths, keyboard, three confusion matrices and A4 passed");
    }
  } finally { await context.close(); }
}

export function verifyForecast(browser, base, db) {
  return withNewsFixture(browser, base, db, slug, checkForecast);
}

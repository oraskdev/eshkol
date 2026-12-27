import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const slug = "science-fair-alumni-grid-questions";
const langs = ["he", "ar", "en", "ru"];

export async function checkEnergyShift(browser, base) {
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
      const lab = page.locator("#energy-shift");
      await lab.locator("fieldset:enabled").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      const choices = lab.getByRole("radio");
      assert.equal(await choices.count(), 3);
      const expectReadings = async (values, peak, ties) => {
        assert.deepEqual(await lab.locator("tbody td:last-child").allTextContents(), values.map(String));
        assert.deepEqual(await lab.locator("output bdi").allTextContents(), [String(peak), "28"]);
        assert.equal(await lab.locator("tbody strong").count(), ties);
      };
      for (const width of [320, 390, 430, 768, 1440]) {
        await page.setViewportSize({width, height: 800});
        await expectReadings([8,14,6], 14, 1);
        await choices.nth(1).focus();
        await page.keyboard.press("ArrowUp");
        await expectReadings([12,10,6], 12, 1);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await expectReadings([8,10,10], 10, 2);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        assert.equal(await lab.locator("details[open]").count(), 1);
        assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("label")).every(l => l.getBoundingClientRect().height >= 44)));
        if (width === 320) {
          const text = await printActivity(context, lab);
          assert.match(text,/28/);
          assert.match(text,/10/);
        }
        await lab.locator("summary").focus();
        await page.keyboard.press("Enter");
        await choices.nth(1).check();
      }
      console.log("Energy shift", lang, "5 widths, keyboard, three schedules, tied peak and A4 passed");
    }
  } finally { await context.close(); }
}

export function verifyEnergyShift(browser, base, db) {
  return withNewsFixture(browser, base, db, slug, checkEnergyShift);
}

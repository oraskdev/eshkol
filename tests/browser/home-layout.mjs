import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const origin = process.env.CHECK_ORIGIN || "https://kitaalef.com";
const destination = process.env.LAYOUT_DIR;
if (destination) await mkdir(destination, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
const results = [];
try {
  for (const width of [320, 360, 375, 390, 412, 660, 768, 1024, 1440]) {
    const phone = width <= 660;
    const context = await browser.newContext({
      viewport: { width, height: phone ? 844 : 900 }, isMobile: phone, hasTouch: phone, reducedMotion: "reduce",
    });
    await context.addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    const page = await context.newPage();
    assert.equal((await page.goto(origin)).status(), 200);
    await page.locator(".paper-art img").evaluate(image => image.decode());
    await page.evaluate(() => document.fonts.ready);
    const geometry = await page.evaluate(() => {
      const bounds = element => {
        const { left, right, width } = element.getBoundingClientRect();
        return { left, right, width };
      };
      const title = document.querySelector("#home-title");
      const lineHeight = Number.parseFloat(getComputedStyle(title).lineHeight);
      return {
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        titleLines: Math.round(title.getBoundingClientRect().height / lineHeight),
        hero: bounds(document.querySelector(".paper-hero")),
        controls: [...document.querySelectorAll(".paper-hero form, .paper-hero input, .paper-hero button")].map(bounds),
        iconsLoaded: document.fonts.check('18px "Portal Lucide"'),
      };
    });
    assert.equal(geometry.scrollWidth, geometry.width);
    assert.equal(geometry.titleLines, 2, "Headline should form two balanced lines at " + width);
    assert.ok(geometry.iconsLoaded);
    for (const { left, right, width: controlWidth } of geometry.controls) {
      assert.ok(left >= geometry.hero.left && right <= geometry.hero.right && controlWidth >= 44);
    }
    assert.equal(await page.locator("dialog[open]").count(), 0);
    if (destination && (width === 390 || width === 1440)) {
      await page.screenshot({ path: destination + "/home-" + width + ".png" });
    }
    await page.getByRole("button", { name: "פתיחת תפריט" }).click();
    await page.getByRole("dialog", { name: "תפריט האתר" }).waitFor();
    await page.keyboard.press("Escape");
    if (width === 390) {
      await page.getByRole("searchbox").fill("חציון");
      await page.getByRole("button", { name: "חיפוש", exact: true }).click();
      await page.waitForURL(/learn\?q=/);
      assert.equal(await page.locator("#catalog-search").inputValue(), "חציון");
      assert.ok(await page.locator(".resource-grid a").count() > 0);
      await page.goto(origin);
      await page.getByRole("link", { name: "כיתה ד׳", exact: true }).click();
      await page.waitForURL(/learn\?band=/);
      assert.equal(await page.locator("select[name=band]").inputValue(), "ד");
    }
    results.push(geometry);
    await context.close();
  }
} finally {
  await browser.close();
}
if (destination) {
  await writeFile(destination + "/layout.json", JSON.stringify({ origin, at: new Date().toISOString(), results }, null, 2));
}
console.log(results.length + " viewport checks passed");

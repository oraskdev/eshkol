import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const slug = "colby-photography-exposure-time";

export async function checkExposure(browser, base) {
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
      const lab = page.locator("#exposure-lab");
      const slider = lab.getByRole("slider");
      await lab.locator("input:enabled").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      const check = async last => {
        const photos = [...Array(99).fill(4), last];
        const sum = photos.reduce((a,b) => a+b);
        assert.equal(await slider.inputValue(), String(last));
        assert.deepEqual(await lab.locator("output bdi").allTextContents(), [
          "99 × 4 + " + last + " = " + sum + " ms", sum + " ÷ 100 = " + (sum/photos.length).toFixed(2) + " ms",
        ]);
        return lab.locator("output span").last().textContent();
      };
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:850});
        const low = await check(6);
        await lab.getByRole("button",{name:"104",exact:true}).click();
        const equal = await check(104);
        await slider.press("ArrowRight");
        const high = await check(105);
        await slider.press("ArrowLeft");
        await slider.press("ArrowLeft");
        const solved = await check(103);
        assert.equal(new Set([low,equal,high,solved]).size,4);
        await lab.locator("summary").press("Enter");
        assert.equal(await lab.locator("details[open]").count(),1);
        assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("button,input")).every(b => b.getBoundingClientRect().height >= 44)));
        if (width === 320) {
          const text = await printActivity(context, lab);
          assert.match(text,/499/);
          assert.match(text,/4\.99/);
        }
        await lab.locator("summary").press("Enter");
        await lab.getByRole("button",{name:"6",exact:true}).click();
      }
      console.log("Exposure",lang,"5 widths, strict boundary, keyboard and A4 passed");
    }
  } finally { await context.close(); }
}

export function verifyExposure(browser, base, db) {
  return withNewsFixture(browser, base, db, slug, checkExposure);
}

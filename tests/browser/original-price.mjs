import assert from "node:assert/strict";
import { printActivity, withNewsFixture } from "./news-fixture.mjs";

const slug = "hechinger-school-insurance-percent";

export async function checkOriginalPrice(browser, base) {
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
      const lab = page.locator("#original-price");
      await lab.locator("input:enabled").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      const bills = lab.locator('input[name="bill"]');
      const prices = lab.locator('input[name="price"]');
      const examples = [
        [230,15,200,[180,200,220]], [360,20,300,[300,320,340]],
        [125,25,100,[80,96,100]], [550,10,500,[490,500,510]],
      ];
      assert.equal(await bills.count(), examples.length);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:850});
        for (const [i,[total,rate,answer,options]] of examples.entries()) {
          await bills.nth(i).press("Space");
          assert.equal(await bills.nth(i).locator("..").textContent(), "$"+total+" (+"+rate+"%)");
          assert.equal(await lab.locator("output").textContent(),"");
          assert.equal(await lab.locator("details[open]").count(),0);
          for (const [j,price] of options.entries()) {
            assert.equal(await prices.nth(j).locator("..").textContent(), String(price));
            await prices.nth(j).press("Space");
            const extra = Math.round(price*rate/100);
            assert.deepEqual(await lab.locator("output bdi").allTextContents(), [
              String(price), price+" × "+rate+"% = "+extra, price+" + "+extra+" = "+(price+extra),
            ]);
            const correct = {he:"נכון!",en:"Correct!",ar:"صحيح!",ru:"Верно!"};
            assert.equal((await lab.locator("output").textContent()).includes(correct[lang]),price===answer);
          }
          await lab.locator("summary").press("Enter");
          assert.deepEqual(await lab.locator("details[open] bdi").allTextContents(), [
            total+" × 100 ÷ "+(100+rate)+" = "+answer, total+" − "+answer+" = "+(total-answer),
          ]);
          assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
            el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
            Array.from(el.querySelectorAll("label")).every(b => b.getBoundingClientRect().height >= 44)));
          if (width === 320 && i === 0) {
            await prices.nth(1).press("Space");
            const text = await printActivity(context, lab);
            assert.match(text,/230/);
            assert.match(text,/200/);
            assert.match(text,/115/);
          }
        }
      }
      console.log("Original price",lang,"12 answers, 5 widths, keyboard and A4 passed");
    }
  } finally { await context.close(); }
}

export function verifyOriginalPrice(browser, base, db) {
  return withNewsFixture(browser, base, db, slug, checkOriginalPrice);
}

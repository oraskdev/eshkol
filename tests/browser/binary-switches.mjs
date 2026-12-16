import assert from "node:assert/strict";

export async function verifyBinarySwitches(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["decimal-to-binary", "binary-add-carry"];
    for (const [k, slug] of slugs.entries()) {
      await page.goto(origin + "/learn/" + slug + "#binary-lab");
      const lab = page.locator("#binary-lab");
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await lab.locator('a[href="/learn/' + slugs[1-k] + '#binary-lab"]').count(), 1);
      const row = lab.locator(".bit-row").first();
      const controls = lab.locator(".binary-controls button");
      const status = lab.getByRole("status");
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        await lab.getByRole("radio").first().check();
        await controls.last().click();
        // Change the left operand from 7 to 63, or the conversion input from 18 to 0.
        for (const i of k ? [0,1,2] : [1,4]) {
          const bit = row.getByRole("button").nth(i);
          await bit.focus();
          await bit.press("Space");
          assert.equal(await bit.getAttribute("aria-pressed"), k ? "true" : "false");
        }
        assert.match(await status.innerText(), /שלב 1 מתוך/);
        assert.ok(await controls.first().isDisabled());
        if (k) {
          for (let i=0; i<6; i++) await controls.last().click();
          assert.match(await status.innerText(), /1000000/);
          const label = row.locator(".bit-weight").first();
          assert.equal(await label.evaluate(el=>getComputedStyle(el).color), "rgb(255, 255, 255)");
          assert.match(await status.innerText(), /000000,/);
        } else {
          assert.match(await status.innerText(), /0 = 0/);
        }
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth), false);
        await capture?.(page, lab, slug, width, k ? "overflow" : "zero");
        if (k) {
          await lab.locator(".bit-row").last().getByRole("button").last().click();
          assert.match(await status.innerText(), /111111 \+ 0/);
        }
      }
    }
  } finally { await page.close(); }
}

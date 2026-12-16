import assert from "node:assert/strict";

export async function verifyRatioLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["reduced-ratio", "aspect-fit"];
    for (const [k, slug] of slugs.entries()) {
      await page.goto(origin + "/learn/" + slug + "#ratio-lab");
      const lab = page.locator("#ratio-lab");
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await lab.locator('a[href="/learn/' + slugs[1-k] + '#ratio-lab"]').count(), 1);
      const slider = lab.getByRole("slider");
      const status = lab.getByRole("status");
      const choose = (n, name="ratio-example") => lab.locator('input[name="'+name+'"]').nth(n).check();
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        if (!k) {
          for (const [i, best] of [6,6,4,1].entries()) {
            await choose(i);
            await slider.press("Home");
            assert.equal(await slider.inputValue(), "1");
            for (let n=1; n<best; n++) await slider.press("ArrowRight");
            assert.match(await status.innerText(), /נכון!/);
            if (!i && capture) await capture(page,lab,slug,width,"exact");
            await lab.getByRole("button",{name:"הוספה באחת"}).click();
            assert.match(await status.innerText(), /מחוץ לשקיות/);
          }
        } else {
          await choose(0,"fit-mode");
          await choose(0);
          assert.match(await status.innerText(), /למעלה 20 פיקסלים, למטה 20/);
          await choose(1,"fit-mode");
          assert.match(await status.innerText(), /משמאל 30 פיקסלים, מימין 30/);
          await slider.press("End");
          assert.match(await status.innerText(), /משמאל 60 פיקסלים, מימין 0/);
          assert.match(await lab.locator("svg svg g").getAttribute("transform"), /translate\(-60 0\)/);
          await lab.getByRole("button",{name:"הפחתה באחת"}).click();
          assert.equal(await slider.inputValue(), "59");
          if (capture) await capture(page,lab,slug,width,"crop");
          await choose(1);
          assert.match(await status.innerText(), /למעלה 40 פיקסלים, למטה 40/);
          await choose(2);
          assert.equal(await slider.count(),0);
          assert.match(await status.innerText(),/מתאימה בדיוק/);
        }
        await lab.locator("summary").click();
        assert.ok(await lab.locator("details[open]").count());
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        await lab.locator("summary").click();
      }
    }
  } finally { await page.close(); }
}

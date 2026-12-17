import assert from "node:assert/strict";

export async function verifyPriceSteps(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce", hasTouch: true });
  const origin = new URL(base).origin;
  const slugs = ["percent-up-then-down","order-of-discounts"];
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin + "/") ? r.continue() : r.abort());
    for (const [i,slug] of slugs.entries()) {
      const res = await page.goto(origin+"/learn/"+slug+"#price-steps",{waitUntil:"networkidle"});
      assert.equal(res.status(),200);
      const lab = page.locator("#price-steps");
      const slider = lab.getByRole("slider");
      const next = lab.getByRole("button").last();
      assert.equal(await lab.getByRole("link").getAttribute("href"),"/learn/"+slugs[1-i]+"#price-steps");
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        await lab.scrollIntoViewIfNeeded();
        assert(await lab.evaluate(el => document.documentElement.scrollWidth <= innerWidth && el.scrollWidth <= el.clientWidth));
        assert(await lab.locator("button,input").evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=44)));
        await capture?.(lab,slug,width);
      }
      await page.setViewportSize({width:390,height:900});
      if (i) {
        await lab.getByRole("button",{name:"מה יקרה בסדר הפוך?"}).tap();
        assert.match(await lab.innerText(),/180 ₪/);
      }
      for (const amount of i ? [25,10,40] : [20,25,30]) {
        assert(await next.isDisabled());
        await lab.getByRole("button",{name:"רמז"}).first().tap();
        assert.equal(await lab.locator("button").first().getAttribute("aria-expanded"),"true");
        await slider.press("Home");
        for(let j=0;j<amount;j+=5) await slider.press("ArrowRight");
        await page.waitForFunction(()=>document.querySelector("#price-steps [role=status]")?.textContent.includes("בדיוק"));
        assert(await next.isEnabled());
        await next.tap();
      }
      assert(await next.isDisabled());
      assert.match(await lab.innerText(),/משימה 1 מתוך 3/);
    }
  } finally { await page.close(); }
}

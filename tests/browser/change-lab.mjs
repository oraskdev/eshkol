import assert from "node:assert/strict";

export async function verifyChangeLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["change-from-twenty-shekels", "change-from-fifty-count-up"];
    for (const [mode, slug] of slugs.entries()) {
      const path = "/learn/" + slug;
      await page.goto(origin + "/parents/" + (mode ? "kita-gimel" : "kita-bet"));
      await page.locator('a[href="' + path + '#change-lab"]').click();
      const lab = page.locator("#change-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/' + slugs[1-mode] + '#change-lab"]').count(), 1);
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      const counts = mode ? [16,35,10,39,24,9] : [7,12,3,15,10,1];
      for (const width of capture ? [320,390,430,768,1440] : [320,1440]) {
        await page.setViewportSize({width, height: 900});
        for (const [i, n] of counts.entries()) {
          assert(await reset.isDisabled() && await next.isDisabled());
          const values = (await choices.allTextContents()).map(Number);
          const answer = n;
          const amounts = (await lab.locator("dd").allTextContents()).map(t => parseInt(t, 10));
          assert.equal(amounts.length, mode ? 3 : 2);
          const payment = amounts.pop();
          assert.equal(payment, mode ? 50 : 20);
          assert.equal(payment - amounts.reduce((a,b)=>a+b,0), n);
          assert(values.includes(answer));
          await choices.nth(values.findIndex(v=>v !== answer)).press("Enter");
          assert(await next.isDisabled());
          assert.match(await lab.getByRole("status").innerText(), /נסו שוב/);
          if (i === 0) {
            await reset.click();
            assert(await reset.isDisabled());
            if (capture) await capture(page,lab,slug,width,"question");
          }
          await choices.nth(values.indexOf(answer)).press("Space");
          assert(await next.isEnabled());
          assert.match(await lab.getByRole("status").innerText(), /נכון!/);
          const coins = (await lab.locator('[role="status"] span').allTextContents()).map(t=>parseInt(t,10));
          assert(coins.every(c=>[1,2,5,10].includes(c)));
          assert.equal(coins.reduce((a,b)=>a+b,0), answer);
          assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
          if (capture && (i === 0 || i === 5)) await capture(page,lab,slug,width,"answer"+i);
          await next.press("Enter");
          assert(await choices.first().evaluate(el=>document.activeElement === el));
        }
      }
    }
  } finally {
    await page.close();
  }
}

import assert from "node:assert/strict";

export async function verifyPairLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["even-odd-pairs", "odd-plus-odd-makes-even"];
    for (const [mode, slug] of slugs.entries()) {
      const path = "/learn/" + slug;
      await page.goto(origin + "/parents/" + (mode ? "kita-bet" : "kita-alef"));
      await page.locator('a[href="' + path + '#pair-lab"]').click();
      const lab = page.locator("#pair-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/' + slugs[1-mode] + '#pair-lab"]').count(), 1);
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      const counts = mode ? [8,11,12,14,17,20] : [5,8,12,1,17,20];
      for (const width of capture ? [320,390,430,768,1440] : [320,1440]) {
        await page.setViewportSize({width, height: 900});
        for (const [i, n] of counts.entries()) {
          assert(await reset.isDisabled() && await next.isDisabled());
          const values = (await choices.allTextContents()).map(Number);
          const answer = mode ? Math.floor(n/2) : n%2;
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
          assert.match(await lab.getByRole("status").innerText(), n%2 ? /המספר אי־זוגי/ : /המספר זוגי/);
          assert.equal(await lab.locator('[aria-hidden="true"] > span').count(), Math.ceil(n/2));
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

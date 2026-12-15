import assert from "node:assert/strict";

export async function verifyShareLab(browser, base, capture) {
  const page = await browser.newPage({serviceWorkers: "block", reducedMotion: "reduce"});
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url: origin, name: "kita_traffic_v1", value: "essential"}]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["half-quarter-equal-pieces", "fair-share", "unit-fractions-bigger-denominator"];
    const answers = [
      ["חצי","רבע","אף אחד מהם","רבע","חצי","אף אחד מהם"],
      ["3","1","4","2","3","0"],
      ["בעליון","בתחתון","שניהם שווים","בתחתון","בעליון","שניהם שווים"],
    ];
    for (const [mode, slug] of slugs.entries()) {
      await page.goto(origin + "/parents/kita-" + ["alef","bet","gimel"][mode]);
      await page.locator('a[href="/learn/' + slug + '#share-lab"]').click();
      const lab = page.locator("#share-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/' + slugs[(mode+1)%3] + '#share-lab"]').count(), 1);
      const plot = lab.locator('[aria-hidden="true"]');
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      for (const width of capture ? [320,390,430,768,1440] : [320,1440]) {
        await page.setViewportSize({width, height:900});
        for (const [i,answer] of answers[mode].entries()) {
          assert(await reset.isDisabled() && await next.isDisabled());
          const values = await choices.allTextContents();
          assert.equal(new Set(values).size, 3);
          assert(values.includes(answer));
          const totals = [[2,4,4,8,6,8],[6,7,12,14,15,16],[6,9,8,7,12,12]];
          assert.equal(await plot.locator("i").count(), totals[mode][i]);
          if (mode !== 1) assert.equal(await plot.locator("i[class]").count(), mode === 2 ? 2 : [1,1,3,2,3,3][i]);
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
          if (mode === 1) {
            const bowls = await plot.locator("span").evaluateAll(list=>list.map(el=>el.childElementCount));
            assert.deepEqual(bowls, [[3,3],[3,3,1],[4,4,4],[4,4,4,2],[3,3,3,3,3],[4,4,4,4]][i]);
          }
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

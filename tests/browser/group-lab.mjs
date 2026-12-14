import assert from "node:assert/strict";

export async function verifyGroupLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
    const slugs = ["equal-groups-times-story", "division-question-units"];
    for (const [mode, slug] of slugs.entries()) {
      const path = "/learn/" + slug;
      await page.goto(origin + "/parents/" + (mode ? "kita-gimel" : "kita-bet"));
      await page.locator('a[href="' + path + '#group-lab"]').click();
      const lab = page.locator("#group-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/' + slugs[1-mode] + '#group-lab"]').count(), 1);
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      const counts = mode ? [4,4,3,3,6,6] : [12,10,14,20,18,24];
      const trays = mode ? [3,4,5,3,4,6] : [3,5,2,4,6,3];
      for (const width of capture ? [320,390,430,768,1440] : [320,1440]) {
        await page.setViewportSize({width, height: 900});
        for (const [i, n] of counts.entries()) {
          assert(await reset.isDisabled() && await next.isDisabled());
          const values = (await choices.allTextContents()).map(Number);
          const answer = n;
          const plot = lab.locator('[aria-hidden="true"]');
          const total = mode ? [12,12,15,15,24,24][i] : n;
          assert.equal(await plot.locator('i').count(), total);
          assert.equal(await plot.locator('span').count(), mode ? 1 : trays[i]);
          const unit = mode ? (i % 2 ? 'מגשים' : 'זרעים בכל מגש') : 'זרעים בסך הכול';
          assert.equal(await lab.getByRole('button',{name:n+' '+unit,exact:true}).count(), 1);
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
          assert((await lab.getByRole('status').innerText()).includes(n+' '+unit));
          assert.deepEqual(await plot.locator('span').evaluateAll(rows=>rows.map(row=>row.childElementCount)),
            Array(trays[i]).fill(total / trays[i]));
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

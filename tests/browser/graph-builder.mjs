import assert from "node:assert/strict";

export async function verifyGraphBuilder(browser, base, capture) {
  const page = await browser.newPage({serviceWorkers:"block", reducedMotion:"reduce"});
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["grade-three-picture-graph-key","grade-three-scaled-bar-comparison"];
    const expected = [
      [[3,5],[5,2],[2,4],[4,3],[3,6],[6,1]],
      [[4,2],[2,5],[6,3],[1,4],[3,6],[5,4]],
    ];
    for (const [mode,slug] of slugs.entries()) {
      await page.goto(origin+"/parents/kita-gimel");
      await page.locator('a[href="/learn/'+slug+'#graph-builder"]').click();
      const lab = page.locator("#graph-builder");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-mode]+'#graph-builder"]').count(),1);
      const rows = lab.getByRole("group");
      const check = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      for (const width of capture ? [320,390,430,768,1440] : [390]) {
        await page.setViewportSize({width,height:1000});
        for (const [round,counts] of expected[mode].entries()) {
          assert.match(await lab.locator("h3").innerText(), new RegExp("משימה "+(round+1)+" מתוך 6"));
          assert.equal(await lab.locator("[data-filled=true]").count(),0);
          const add = rows.first().locator("button").first();
          await add.focus();
          await page.keyboard.press("Enter");
          await rows.first().locator("button").last().click();
          await check.click();
          assert.match(await lab.locator('[role="status"]').innerText(),/הוסיפו/);
          if (capture && !round) await capture(page,lab,slug,width,"retry");
          await reset.click();
          assert(await lab.locator("h3").evaluate(h => h === document.activeElement));
          for (const [i,count] of counts.entries()) {
            const row = rows.nth(i);
            const plus = row.locator("button").first();
            for (let j=0;j<count;j++) await plus.press("Enter");
            assert.equal(await row.locator("[data-filled=true]").count(),count);
          }
          await check.click();
          assert.match(await lab.locator('[role="status"]').innerText(),/נכון!/);
          if (capture && !round) await capture(page,lab,slug,width,"solved");
          assert(await lab.evaluate(e=>e.scrollWidth<=e.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
          await check.click();
        }
      }
    }
  } finally { await page.close(); }
}

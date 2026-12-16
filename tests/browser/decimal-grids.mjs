import assert from "node:assert/strict";

export async function verifyDecimalGrids(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["decimal-comparison", "decimal-place-workshop"];
    const correct = [["השמאלי","שווים","הימני","הימני"],["0.42","0.96","1.00","1.16"]];
    for (const [k,slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#decimal-grids",{waitUntil:"load"});
      const lab = page.locator("#decimal-grids");
      const status = lab.getByRole("status").last();
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-k]+'#decimal-grids"]').count(),1);
      for (const [i,width] of [320,390,430,768,1440].entries()) {
        await page.setViewportSize({width,height:880});
        const idx=i%4;
        await lab.getByRole("radio").nth(idx).check();
        await lab.locator("[aria-pressed=true]").waitFor({state:"detached"});
        const buttons = lab.locator("button[aria-pressed]");
        const options = await buttons.allTextContents();
        assert.equal(new Set(options).size,3);
        for (const label of options.filter(x=>x!==correct[k][idx])) {
          await lab.getByRole("button",{name:label,exact:true}).click();
          assert.doesNotMatch(await status.innerText(),/נכון/);
        }
        await lab.getByRole("button",{name:correct[k][idx],exact:true}).focus();
        await page.keyboard.press("Enter");
        assert.match(await status.innerText(),/נכון/);
        assert.equal(await lab.locator("[aria-pressed=true]").count(),1);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const solution = lab.locator("details");
        assert.equal(await solution.getAttribute("open"), null);
        await solution.locator("summary").click();
        if (k === 1) {
          const cells = [42, 96, 100, 116][idx];
          assert.equal(await solution.locator("svg").count(), Math.ceil(cells / 100));
          assert.equal(await solution.locator('rect:not([fill="#fff"])').count(), cells);
          assert.ok((await solution.innerText()).includes(correct[k][idx]));
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await capture?.(page,lab,slug,width,"answer");
      }
    }
  } finally { await page.close(); }
}

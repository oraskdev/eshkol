import assert from "node:assert/strict";

export async function verifyFractionLines(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["fraction-benchmark", "equivalent-fractions-number-line"];
    const correct = [["לפני החצי","בדיוק בחצי","אחרי החצי"],["4","2","2"]];
    for (const [k,slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#fraction-lines",{waitUntil:"load"});
      const lab = page.locator("#fraction-lines");
      const status = lab.getByRole("status").last();
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-k]+'#fraction-lines"]').count(),1);
      for (const [i,width] of [320,390,430,768,1440].entries()) {
        await page.setViewportSize({width,height:880});
        const idx=i%3;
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
        await capture?.(page,lab,slug,width,"answer");
      }
    }
  } finally { await page.close(); }
}

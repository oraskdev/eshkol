import assert from "node:assert/strict";

export async function verifyDivisionLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["fair-division-remainders", "long-division-with-remainder"];
    const correct = [["4","0","4","1"],["23","0","5","72"]];
    for (const [k,slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#division-lab",{waitUntil:"load"});
      const lab = page.locator("#division-lab");
      const status = lab.getByRole("status").last();
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-k]+'#division-lab"]').count(),1);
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
          assert.doesNotMatch(await status.innerText(),/נכון|בחרו תשובה/);
          assert.ok((await status.innerText()).length > 20);
        }
        await lab.getByRole("button",{name:correct[k][idx],exact:true}).focus();
        await page.keyboard.press("Enter");
        assert.match(await status.innerText(),/נכון/);
        assert.equal(await lab.locator("[aria-pressed=true]").count(),1);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const solution = lab.locator("details");
        assert.equal(await solution.getAttribute("open"), null);
        await solution.locator("summary").click();
        const n = [[17,20,21,24],[638,824,905,952]][k][idx];
        const d = k ? [4,8,6,8][idx] : 5;
        if (k === 1) {
          const digits = await solution.locator("tbody strong").allTextContents();
          assert.equal(digits.join(""),String(Math.floor(n/d)));
          assert.equal(await solution.locator("tbody tr:last-child td:last-child").innerText(),String(n%d));
        } else {
          assert.equal(await lab.locator("svg circle").count(), n);
          assert.equal(await lab.locator("svg rect[stroke-dasharray]").count(), Math.ceil(n/d)*d-n);
        }
        assert.ok((await solution.innerText()).includes(`${Math.floor(n/d)} × ${d} + ${n%d} = ${n}`));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await capture?.(page,lab,slug,width,"answer");
      }
    }
  } finally { await page.close(); }
}

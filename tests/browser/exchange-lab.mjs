import assert from "node:assert/strict";

export async function verifyExchangeLab(browser, base, capture) {
  const page = await browser.newPage({serviceWorkers: "block", reducedMotion: "reduce"});
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["three-digit-place-value-zero","column-addition-carry-ten","subtraction-borrow-across-zero"];
    const solutions = [
      [306,740,509,820,103,960],
      [126+157,247+185,358+62,169+94,425+178,288+315],
      [402-35,701-46,603-158,500-72,804-216,900-537],
    ];
    for (const [mode,slug] of slugs.entries()) {
      await page.goto(origin+"/parents/kita-gimel");
      await page.locator('a[href="/learn/'+slug+'#exchange-lab"]').click();
      const lab = page.locator("#exchange-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/'+slugs[(mode+1)%3]+'#exchange-lab"]').count(),1);
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      const cards = async () => (await lab.locator("i").allTextContents()).map(Number).reduce((a,b)=>a+b,0);
      for (const width of capture ? [320,390,430,768,1440] : [390]) {
        await page.setViewportSize({width,height:920});
        for (const [i,solution] of solutions[mode].entries()) {
          const answer = String(solution);
          const values = await choices.allTextContents();
          assert.equal(new Set(values).size,3);
          assert(values.includes(answer));
          const original = mode===2 ? [402,701,603,500,804,900][i] : solution;
          assert.equal(await cards(),original);
          await choices.nth(values.findIndex(x=>x!==answer)).press("Enter");
          assert.match(await lab.getByRole("status").innerText(),/נסו שוב/);
          assert(await next.isDisabled());
          await reset.click();
          assert(await reset.isDisabled());
          if (capture && i===0) await capture(page,lab,slug,width,"question");
          if (mode>0) {
            const forward = lab.getByRole("button",{name:"הדגמת המרה"});
            const back = lab.getByRole("button",{name:"שלב קודם"});
            await forward.press("Enter");
            assert.equal(await cards(),original);
            await back.click();
            assert(await back.isDisabled());
            await forward.click();
            if (await forward.isEnabled()) await forward.click();
            assert.equal(await cards(),original);
            assert(await forward.isDisabled());
          }
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
          await choices.nth(values.indexOf(answer)).press("Space");
          assert.match(await lab.getByRole("status").innerText(),/נכון!/);
          assert.equal(await cards(),solution);
          if (capture && (i===0||i===5)) await capture(page,lab,slug,width,"answer"+i);
          await next.click();
          assert(await next.isDisabled());
        }
      }
    }
  } finally { await page.close(); }
}

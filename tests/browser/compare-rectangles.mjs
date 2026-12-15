import assert from "node:assert/strict";

export async function verifyCompareRectangles(browser, base, capture) {
  const page = await browser.newPage({serviceWorkers: "block", reducedMotion: "reduce"});
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const slugs = ["grade-three-mosaic-area","grade-three-ribbon-perimeter","grade-three-missing-side"];
    const solutions = [
      [8-5,12-6,16-12,20-14,24-16,25-21],
      [16-14,20-12,22-20,20-16,14-10,24-18],
      [14/2-4,16/2-6,20/2-6,18/2-8,22/2-7,24/2-7],
    ];
    for (const [mode,slug] of slugs.entries()) {
      await page.goto(origin+"/parents/kita-gimel");
      await page.locator('a[href="/learn/'+slug+'#compare-rectangles"]').click();
      const lab = page.locator("#compare-rectangles");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/'+slugs[(mode+1)%3]+'#compare-rectangles"]').count(),1);
      const choices = lab.locator("button[aria-pressed]");
      const next = lab.locator("button").nth(-2);
      const reset = lab.locator("button").last();
      for (const width of capture ? [320,390,430,768,1440] : [390]) {
        await page.setViewportSize({width,height:920});
        for (const [i,solution] of solutions[mode].entries()) {
          const answer = String(solution);
          const values = await choices.allTextContents();
          assert.equal(new Set(values).size,4);
          assert(values.includes(answer));
          const boards = lab.locator('[aria-hidden="true"]');
          const counts = await boards.evaluateAll(nodes => nodes.map(n => n.querySelectorAll("i").length));
          assert.equal(counts.length,2);
          if (mode===0) assert.equal(Math.abs(counts[0]-counts[1]),solution);
          if (mode===1) assert.equal(counts[0],counts[1]);
          await choices.nth(values.findIndex(x=>x!==answer)).press("Enter");
          assert.match(await lab.getByRole("status").innerText(),/ניסיתם/);
          assert(await next.isDisabled());
          await reset.click();
          assert(await reset.isDisabled());
          if (capture && i===0) await capture(page,lab,slug,width,"question");
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
          await choices.nth(values.indexOf(answer)).press("Space");
          assert.match(await lab.getByRole("status").innerText(),/נכון!/);
          assert.equal(await lab.locator("bdi").count(),mode===2 ? 1 : 2);
          if (capture && (i===0||i===5)) await capture(page,lab,slug,width,"answer"+i);
          await next.click();
          assert(await next.isDisabled());
        }
      }
    }
  } finally { await page.close(); }
}

import assert from "node:assert/strict";

export async function verifyLineLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce", hasTouch:true });
  const origin = new URL(base).origin;
  const slugs = ["two-equations-substitution", "two-equations-elimination"];
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", route => route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    for (const [index, slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#line-lab", {waitUntil:"networkidle"});
      const lab = page.locator("#line-lab");
      const output = lab.getByRole("status");
      const slope = lab.getByRole("slider").first();
      const height = lab.getByRole("slider").last();
      const mission = lab.getByRole("combobox");
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-index]+'#line-lab"]').count(),1);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        await lab.getByRole("button",{name:"איפוס הישרים"}).tap();
        await mission.selectOption("0");
        assert.match(await output.innerText(), /\(2, 3\)/);
        await slope.press("ArrowRight");
        await height.press("ArrowLeft");
        assert.match(await output.innerText(), /הצלחתם/);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await capture?.(page,lab,slug,width,"point");
        await mission.selectOption("1");
        await slope.press("ArrowRight");
        assert.match(await output.innerText(), /מקבילים/);
        assert.equal(await lab.locator("circle").count(),0);
        await mission.selectOption("2");
        await height.fill("1");
        assert.match(await output.innerText(), /אינסוף/);
        assert.match(await output.innerText(), /הצלחתם/);
        await lab.locator("summary").tap();
        assert.equal(await lab.locator("details[open]").count(),1);
      }
      await capture?.(page,lab,slug,1440,"same");
    }
  } finally { await page.close(); }
}

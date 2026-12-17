import assert from "node:assert/strict";

export async function verifySlopeLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce", hasTouch:true });
  const origin = new URL(base).origin;
  const slugs = ["slope-rate-of-change", "perpendicular-slopes-negative-reciprocal"];
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", route => route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    for (const [index, slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#slope-lab", {waitUntil:"networkidle"});
      const lab = page.locator("#slope-lab");
      const output = lab.getByRole("status");
      const slope = lab.getByRole("slider").first();
      const height = lab.getByRole("slider").last();
      const mission = lab.getByRole("combobox");
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-index]+'#slope-lab"]').count(),1);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        await lab.getByRole("button",{name:"איפוס הנקודה"}).tap();
        await mission.selectOption("0");
        assert.match(await output.innerText(), /שיפוע כחול/);
        await slope.press("ArrowRight");
        await height.press("ArrowLeft");
        assert.match(await output.innerText(), /הצלחתם/);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await capture?.(page,lab,slug,width,"half");
        await mission.selectOption("1");
        await slope.fill("2");
        await height.fill("-3");
        assert.match(await output.innerText(), /הצלחתם/);
        await mission.selectOption("2");
        await slope.fill("5");
        await height.fill("5");
        assert.ok(await lab.locator("svg g[transform] path").first().evaluate(line => line.getTotalLength() > 2 * Math.hypot(120,120)));
        await height.fill("0");
        assert.match(await output.innerText(), /אופקי/);
        await slope.fill("0");
        assert.match(await output.innerText(), /חופפות/);
        assert.doesNotMatch(await output.innerText(), /הצלחתם/);
        await height.fill("4");
        assert.match(await output.innerText(), /אנכי/);
        assert.match(await output.innerText(), /הצלחתם/);
        await lab.locator("summary").tap();
        assert.equal(await lab.locator("details[open]").count(),1);
      }
      await capture?.(page,lab,slug,1440,"vertical");
    }
  } finally { await page.close(); }
}

import assert from "node:assert/strict";

export async function verifyChanceLab(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce", hasTouch:true });
  const origin = new URL(base).origin;
  const slugs = ["independent-events-at-least-one", "binomial-probability-exactly-k"];
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", route => route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    for (const [exact, slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#chance-lab", {waitUntil:"networkidle"});
      const lab = page.locator("#chance-lab");
      const rows = lab.getByRole("group",{name:"מספר הצלחות"}).getByRole("button");
      const mode = lab.getByRole("button",{name:"לפחות",exact:true});
      const output = lab.getByRole("status").locator("strong");
      const reset = lab.getByRole("button",{name:"איפוס הניסוי"});
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-exact]+'#chance-lab"]').count(),1);
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width,height:900});
        await reset.click();
        assert.equal(await output.innerText(), exact ? "37.5%" : "93.75%");
        await mode.press("Enter");
        await rows.nth(2).tap();
        assert.equal(await output.innerText(), "68.75%");
        assert.equal(await lab.locator('[data-included=true]').count(),3);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await capture?.(page,lab,slug,width,"tail");
        await lab.getByRole("combobox").first().selectOption("8");
        await lab.getByRole("combobox").last().selectOption("10");
        await rows.last().press("Space");
        assert.equal(await output.innerText(),"<0.01%");
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await lab.getByRole("combobox").first().selectOption("2");
        assert.equal(await output.innerText(),"1%");
        await rows.first().tap();
        assert.equal(await output.innerText(),"100%");
        await lab.getByRole("button",{name:"בדיוק",exact:true}).tap();
        assert.equal(await output.innerText(),"81%");
      }
      await capture?.(page,lab,slug,1440,"zero");
    }
  } finally { await page.close(); }
}

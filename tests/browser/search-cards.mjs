import assert from "node:assert/strict";

// Automated contrast scans may skip aria-disabled cards even though learners
// still need their positions and states to explain the result.
async function checkRevealedLabels(lab, state) {
  const labels = lab.locator(`[data-state="${state}"] small`);
  const colors = await labels.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).color));
  assert.equal(colors.length, 2);
  assert.deepEqual(colors, ["rgb(255, 255, 255)", "rgb(255, 255, 255)"]);
}

export async function verifySearchCards(browser,base,capture) {
  const page = await browser.newPage({serviceWorkers:"block",reducedMotion:"reduce",hasTouch:true});
  const origin = new URL(base).origin;
  const slugs = ["linear-search-worst-case","binary-search-interval"];
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", route=>route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    for (const [binary,slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#search-cards",{waitUntil:"networkidle"});
      const lab = page.locator("#search-cards");
      const cards = lab.getByRole("group").getByRole("button");
      const status = lab.getByRole("status");
      const restart = lab.getByRole("button",{name:"התחלה מחדש"});
      const advance = lab.getByRole("button",{name:"לסבב הבא"});
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-binary]+'#search-cards"]').count(),1);
      for(const width of [320,390,430,768,1440]){
        await page.setViewportSize({width,height:900});
        await restart.click();
        assert.equal(await cards.count(),8);
        await cards.last().press("Enter");
        assert.match(await status.innerText(),/לא מתאים/);
        assert.equal(await lab.locator('[data-state="סגור"]').count(),8);
        await cards.nth(binary ? 3 : 0).press("Space");
        assert.match(await status.innerText(),/נשארו/);
        assert.equal(await lab.getByRole("button", { name: binary ? /מקום 4\s*14\s*נבדק/ : /מקום 1\s*43\s*נבדק/ }).count(), 1);
        assert.equal(await lab.locator('[data-state="נפסל"]').count(),binary ? 3 : 0);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await checkRevealedLabels(lab, "נבדק");
        await capture?.(page,lab,slug,width,"range");
        for (const pos of binary ? [6,5] : [2,3,4]) await cards.nth(pos-1).tap();
        assert.match(await status.innerText(),binary ? /מצאתם את 20 במקום 5/ : /מצאתם את 7 במקום 4/);
        assert.equal(await lab.locator('[data-state="נמצא"]').count(),1);
        await checkRevealedLabels(lab, "נמצא");
      }
      await advance.click();
      if (!binary) await advance.click();
      for (const pos of binary ? [4,2,1] : [1,2,3,4,5,6,7,8]) await cards.nth(pos-1).click();
      assert.match(await status.innerText(),/חסר ברשימה/);
      await capture?.(page,lab,slug,1440,"absent");
      await restart.click();
      assert.equal(await lab.locator('[data-state="סגור"]').count(),8);
    }
  } finally { await page.close(); }
}

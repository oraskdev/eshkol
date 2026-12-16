import assert from "node:assert/strict";

export async function verifySortingPredictions(browser,base,capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", route=>route.request().url().startsWith(origin+"/") ? route.continue() : route.abort());
    const slugs = ["bubble-sort-comparisons-count","selection-sort-swaps"];
    for (const [k,slug] of slugs.entries()) {
      await page.goto(origin+"/learn/"+slug+"#sorting-lab",{waitUntil:"networkidle"});
      const lab = page.locator("#sorting-lab");
      await lab.waitFor();
      assert.equal(await lab.locator('a[href="/learn/'+slugs[1-k]+'#sorting-lab"]').count(),1);
      const status = lab.getByRole("status"), cards = lab.locator(".sort-editor button");
      const predict = lab.locator(".sort-predict button");
      const back = lab.getByRole("button",{name:"חזרה",exact:true});
      const skip = lab.getByRole("button",{name:"ביצוע השוואה"});
      for(const width of [320,390,430,768,1440]){
        await page.setViewportSize({width,height:900});
        await lab.getByRole("radio").nth(1).check();
        await cards.first().press("Space");
        assert.equal(await cards.first().getAttribute("aria-pressed"),"true");
        await cards.first().press("Enter");
        assert.equal(await cards.first().getAttribute("aria-pressed"),"false");
        await cards.first().press("Enter");
        await cards.last().press("Space");
        assert.deepEqual(await cards.allTextContents(),["5","2","3","4","1"]);
        await predict.nth(1-k).click();
        assert.match(await status.innerText(), /0 מתוך 1/);
        await back.click();
        assert.ok(await back.isDisabled());
        await predict.nth(k).click();
        assert.match(await status.innerText(), /1 מתוך 1/);
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
        await capture?.(page,lab,slug,width,"prediction");
        if(width===320){
          for(let i=1;i<10;i++) await skip.click();
          assert.match(await status.innerText(),/הרשימה ממוינת/);
          assert.match(await status.innerText(),/1 מתוך 1/);
          assert.deepEqual(await lab.locator(".sorting-cards span").allTextContents(),["1","2","3","4","5"]);
          await lab.getByRole("button",{name:"מהתחלה",exact:true}).click();
          assert.doesNotMatch(await status.innerText(),/תחזיות נכונות/);
        }
      }
    }
  } finally { await page.close(); }
}

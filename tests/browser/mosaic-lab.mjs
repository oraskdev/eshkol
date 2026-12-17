import assert from "node:assert/strict";

export async function verifyMosaicLab(browser, base, capture) {
  const page=await browser.newPage({serviceWorkers:"block",reducedMotion:"reduce",hasTouch:true});
  const slugs=["rectangle-pushed-parallelogram-area","grid-triangle-enclosing-rectangle"];
  const origin=new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*",r=>r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    for(const [i,slug] of slugs.entries()){
      await page.goto(origin+"/learn/"+slug+"#mosaic-lab",{waitUntil:"networkidle"});
      const lab=page.locator("#mosaic-lab");
      const status=lab.getByRole("status");
      const sliders=lab.getByRole("slider");
      const next=lab.getByRole("button").last();
      const hint=lab.getByRole("button").first();
      assert.equal(await lab.getByRole("link").getAttribute("href"),"/learn/"+slugs[1-i]+"#mosaic-lab");
      assert.ok(await next.isDisabled());
      await hint.tap();
      assert.equal(await hint.getAttribute("aria-expanded"),"true");
      await sliders.first().press("ArrowRight");
      await sliders.last().press(i?"ArrowLeft":"ArrowRight");
      await status.filter({hasText:"הצלחתם"}).waitFor();
      assert.ok((await status.textContent()).includes(i?"= 22":"= 30"));
      for(const width of [320,390,430,768,1440]){
        await page.setViewportSize({width,height:860});
        assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1));
        if(capture)await capture(page,lab,slug,width,"first");
      }
      await next.tap();
      assert.equal(await hint.getAttribute("aria-expanded"),"false");
      await sliders.first().press(i?"ArrowRight":"Home");
      if(i) for(let j=0;j<2;j++)await sliders.first().press("ArrowRight");
      await status.filter({hasText:"הצלחתם"}).waitFor();
      await next.press("Enter");
      await sliders.first().press(i?"ArrowLeft":"End");
      for(let j=0;j<2;j++)await sliders.last().press(i?"ArrowRight":"ArrowLeft");
      await status.filter({hasText:"הצלחתם"}).waitFor();
      assert.ok((await status.textContent()).includes(i?"= 16":"= 18"));
      if(capture)await capture(page,lab,slug,1440,"third");
      await next.tap();
      assert.ok(await next.isDisabled());
      assert.match(await status.textContent(),/אתגר 1/);
    }
  } finally { await page.close(); }
}

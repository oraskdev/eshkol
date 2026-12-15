import assert from "node:assert/strict";

export async function verifyFractionGroups(browser, base, capture) {
  const page = await browser.newPage({ serviceWorkers:"block", reducedMotion:"reduce" });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{url:origin,name:"kita_traffic_v1",value:"essential"}]);
    await page.route("**/*", r => r.request().url().startsWith(origin+"/") ? r.continue() : r.abort());
    const answers = {
      "whole-from-unit-fraction": [[14,7],[20,15],[18,15]],
      "fraction-of-a-set-counters": [[10,5],[12,4],[18,12]],
    };
    for (const [slug, cases] of Object.entries(answers)) {
      await page.goto(origin+"/learn/"+slug+"#fraction-groups", {waitUntil:"load"});
      const lab = page.locator("#fraction-groups");
      const status = lab.getByRole("status").last();
      const choice = n => lab.getByRole("button",{name:String(n),exact:true});
      await lab.waitFor();
      await page.waitForLoadState("networkidle");
      for (const [i,width] of [320,390,430,768,1440].entries()) {
        await page.setViewportSize({width,height:880});
        const idx=i%3;
        const [first,second] = cases[idx];
        await lab.getByRole("radio").nth(idx).check();
        await lab.locator("[aria-pressed=true]").waitFor({state:"detached"});
        assert.equal(await lab.locator('[aria-pressed=true]').count(),0);
        assert.equal(new Set(await lab.locator("button[aria-pressed]").allTextContents()).size,3);
        await choice(second).click();
        assert.match(await status.innerText(),/ספרתם|עמודות/);
        await choice(first).focus();
        await page.keyboard.press("Enter");
        assert.match(await status.innerText(),/נכון/);
        await capture?.(page,lab,slug,width,"part");
        await lab.getByRole("button",{name:/לשאלה/}).click();
        assert.equal(await page.evaluate(()=>document.activeElement.id),"group-prompt");
        await choice(first).click();
        assert.doesNotMatch(await status.innerText(),/נכון/);
        await choice(second).click();
        assert.match(await status.innerText(),/נכון/);
        await lab.locator("summary").click();
        if (slug.startsWith("whole")) await lab.locator("svg text").filter({hasText:"?"}).first().waitFor({state:"hidden"});
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
        await capture?.(page,lab,slug,width,"remainder");
      }
    }
  } finally { await page.close(); }
}

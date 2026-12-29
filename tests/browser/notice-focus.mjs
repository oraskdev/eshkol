import assert from "node:assert/strict";

export async function verifyNoticeFocus(browser, base) {
  const ctx = await browser.newContext({
    viewport: { width: 320, height: 740 }, serviceWorkers: "block", reducedMotion: "reduce",
  });
  try {
    await ctx.addCookies([{ url: base, name: "kita_traffic_v1", value: "essential" }]);
    const page = await ctx.newPage();
    await page.goto(base + "/learn/english-notice-inference", { waitUntil: "networkidle" });
    const choices = page.locator("#notice-lab button");
    assert.equal(await choices.count(), 27);
    await choices.first().focus();
    for (let i = 0; i < 27; i++) {
      if (i) await page.keyboard.press("Tab");
      // Include native keyboard scrolling and the frame following focus.
      await page.waitForFunction(index => {
        const choice = document.querySelectorAll("#notice-lab button")[index];
        const box = choice.getBoundingClientRect();
        const x = box.left + box.width / 2;
        return document.activeElement === choice &&
          [box.top + 4, box.bottom - 4].every(y => choice.contains(document.elementFromPoint(x, y)));
      }, i, { timeout: 3000 });
      if (i % 3 === 0) {
        await page.keyboard.press("Enter");
        await page.locator("#notice-lab button[aria-pressed=true]").nth(i / 3).waitFor();
      }
    }
  } finally {
    await ctx.close();
  }
}

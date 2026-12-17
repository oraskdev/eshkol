import assert from "node:assert/strict";

export async function verifyArcadeAccess(browser, base) {
  const page = await browser.newPage({
    serviceWorkers: "block", reducedMotion: "reduce", hasTouch: true,
    viewport: { width: 320, height: 860 },
  });
  const origin = new URL(base).origin;
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", r => r.request().url().startsWith(origin + "/") ? r.continue() : r.abort());
    for (const slug of ["ten-bus", "hanoi", "pattern-train"]) {
      await page.goto(origin + "/games/" + slug);
      const start = page.getByTestId("arcade-start");
      if (slug === "hanoi") await start.press("Enter");
      else await start.tap();
      const stage = page.locator(".arcade-stage");
      await stage.waitFor();
      assert.equal(await stage.getAttribute("role"), "group");
      assert.equal(await page.locator(".arcade :is(span,div)[aria-label]:not([role])").count(), 0);
      if (slug === "hanoi") {
        for (let key = 1; key <= 3; key++) {
          const peg = stage.getByRole("button", { name: new RegExp("^" + key + " ") });
          assert.equal((await peg.innerText()).trim(), String(key));
        }
      } else {
        await page.getByRole("img", { name: /^לבבות:/ }).waitFor();
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
  } finally {
    await page.close();
  }
}

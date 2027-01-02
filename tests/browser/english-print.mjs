import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

export async function verifyEnglishPrint(browser, base) {
  const page = await browser.newPage({ serviceWorkers: "block", reducedMotion: "reduce" });
  try {
    await page.context().addCookies([{ url: base, name: "kita_traffic_v1", value: "essential" }]);
    await page.goto(base + "/learn/english-present-simple-vs-continuous", { waitUntil: "networkidle" });
    const exercise = page.locator("#worked-explanation");
    const options = exercise.locator("button");
    assert.deepEqual((await options.allTextContents()).sort(), ["is taking", "takes"]);
    await options.first().press("Enter");
    await exercise.locator('button[aria-pressed="true"]').waitFor();
    await page.emulateMedia({ media: "print" });
    assert.ok(await exercise.locator('[role="status"]').isHidden());
    assert.ok(await exercise.locator("details").isHidden());
    const styles = await options.evaluateAll(buttons => buttons.map(button => {
      const style = getComputedStyle(button);
      return [style.color, style.backgroundColor, style.textDecoration, style.outline, style.fontWeight];
    }));
    assert.deepEqual(styles[0], styles[1]);
    const pdf = await page.pdf({ format: "A4" });
    const text = execFileSync("pdftotext", ["-layout", "-", "-"], { input: pdf, encoding: "utf8" })
      .replace(/[\u202a-\u202e\u2066-\u2069]/g, "");
    for (const answer of ["takes", "is taking"]) {
      assert.ok(text.split("\n").some(line => line.trim() === answer), answer);
    }
    await exercise.locator("details").evaluate(el => { el.open = true; });
    assert.ok(await exercise.locator("details strong").isVisible());
  } finally {
    await page.close();
  }
}

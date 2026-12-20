import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { chromium } from "playwright-core";
import sharp from "sharp";

const origin = process.env.CHECK_ORIGIN || process.env.APP_URL;
if (!origin) throw new Error("Set CHECK_ORIGIN or APP_URL to the app under test.");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const digests = new Set();
  for (const [path, key] of [
    ["/worksheets/fair-share-workshop", "ws-fair-share-workshop"],
    ["/learn/median", "median"],
    ["/studio/picture-bingo", "studio-picture-bingo"],
  ]) {
    assert.equal((await page.goto(origin + path)).status(), 200);
    const figure = page.locator("figure.print-preview");
    const img = figure.locator(".print-preview-desk img");
    await img.evaluate(element => element.decode());
    assert.equal(await img.getAttribute("src"), "/api/learning/preview/" + key);
    const response = await page.request.get(origin + await img.getAttribute("src"));
    assert.equal(response.headers()["content-type"], "image/webp");
    assert.match(response.headers()["x-robots-tag"] || "", /^noindex\b/i);
    const bytes = await response.body();
    const { width, height } = await sharp(bytes).metadata();
    assert.ok(width >= 800 && Math.abs(height / width - Math.SQRT2) < .01);
    digests.add(createHash("sha256").update(bytes).digest("hex"));
    const zoom = figure.getByRole("link", { name: /הגדלה/ });
    await zoom.click();
    assert.equal(await page.locator(".print-preview-dialog[open]").count(), 1);
    const sheet = page.locator(".print-preview-dialog[open] .print-preview-viewport");
    assert.ok(await sheet.evaluate(el => el.scrollWidth >= 2 * el.clientWidth));
    await page.getByRole("button", { name: "התאמה לרוחב" }).click();
    assert.ok(await sheet.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog[open]").count(), 0);
    assert.equal(await zoom.evaluate(el => document.activeElement === el), true);
    assert.equal((await page.request.get(origin + "/api/learning/file?slug=" + key)).status(), 401);
  }
  assert.equal(digests.size, 3);
  for (const suffix of ["ws-fair-share-workshop?page=2", "private-classroom-absent"]) {
    assert.equal((await page.request.get(origin + "/api/learning/preview/" + suffix)).status(), 404);
  }
  await page.goto(origin + "/worksheets?q=" + encodeURIComponent("מעטפות מדבקות"));
  const card = page.locator(".worksheet-result").filter({ has: page.locator('[data-worksheet="fair-share-workshop"]') });
  assert.equal(await card.locator("img").count(), 0);
  await card.locator("summary").click();
  await card.locator("img").evaluate(element => element.decode());
  assert.equal(await page.locator("dialog[open]").count(), 0);
  console.log("Three distinct watermarked A4 images, enlarged view, keyboard dismissal and restored focus, anonymous finder preview, private original guards and invalid preview rejection passed.");
} finally {
  await browser.close();
}

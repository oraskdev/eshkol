import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const origin = 'https://kitaalef.com';
const destination = process.env.CAPTURE_DIR || 'production-evidence';
const options = { executablePath: process.env.CHROMIUM_PATH, headless: false };
const release = await fetch(origin + '/api/editorial/progress').then(async res => {
  assert.equal(res.status, 200);
  return res.json();
});
const news = await fetch(origin + '/sitemaps/news.xml').then(res => res.text());
const newsPath = news.match(/<loc>https:\/\/kitaalef\.com(\/news\/[a-z0-9-]+)<\/loc>/)?.[1];
assert.ok(newsPath, 'A published news story is required');
const routes = { home: '/', kindergarten: '/kindergarten', teachers: '/teachers', students: '/students', worksheet: '/worksheets/hanging-sculpture', magazine: '/magazine/choose-the-denominator', news: newsPath, calendar: '/calendars/tau-5787' };
await mkdir(destination, { recursive: true });
const records = [];
async function capture(page, name, width) {
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  const file = `${name}-${width}.png`;
  await page.screenshot({ path: `${destination}/${file}` });
  records.push({ file, url: page.url(), title: await page.title(), capturedAt: new Date().toISOString() });
  await writeFile(`${destination}/captures.json`, JSON.stringify({ release, records }, null, 2));
}
const browser = await chromium.launch(options);
try {
  for (const width of [390,1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
    await ctx.addCookies([{ url: origin, name: 'kita_traffic_v1', value: 'essential' }]);
    const page = await ctx.newPage();
    for (const [name, path] of Object.entries(routes)) {
      assert.equal((await page.goto(origin + path)).status(), 200, name);
      assert.equal(await page.locator('dialog[open]').count(), 0);
      await capture(page, name, width);
      if (name === 'worksheet') {
        await page.getByRole('button', { name: 'שמירה באוסף', exact: true }).click();
        await page.locator('dialog[open]').waitFor();
        await capture(page, 'registration', width);
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('dialog[open]').count(), 0);
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); }
const profile = await chromium.launchPersistentContext('', { ...options, viewport: null });
try {
  const tab = profile.pages()[0];
  await tab.goto(origin);
  await tab.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const cdp = await profile.newCDPSession(tab);
  await cdp.send('PWA.install', { manifestId: origin + '/' });
  const manifestId = origin + '/';
  const registration = await cdp.send('PWA.getOsAppState', { manifestId });
  await cdp.send('PWA.changeAppUserSettings', { manifestId, displayMode: 'standalone' });
  await cdp.send('PWA.launch', { manifestId });
  let app;
  for (let i = 0; i < 50 && !app; i++) {
    for (const candidate of profile.pages()) {
      if (await candidate.evaluate(() => matchMedia('(display-mode: standalone)').matches).catch(() => false)) {
        app = candidate;
        break;
      }
    }
    if (!app) await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.ok(app, 'The installed app must open in a genuine standalone window');
  const screen = await profile.newCDPSession(app);
  const { windowId } = await screen.send('Browser.getWindowForTarget');
  await screen.send('Browser.setWindowBounds', { windowId, bounds: { width: 428, height: 890 } });
  const pages = [];
  async function captureInstalled(name) {
    const facts = await app.evaluate(() => ({
      url: location.href, width: innerWidth, standalone: matchMedia('(display-mode: standalone)').matches
    }));
    assert.equal(facts.standalone, true);
    await capture(app, name, facts.width);
    pages.push({ name, ...facts });
  }
  assert.equal((await app.goto(origin + '/worksheets')).status(), 200);
  await captureInstalled('installed-pwa-navigation');
  await app.locator('a[href="/worksheets/arabic-packing-list"]').first().click();
  await app.waitForURL(origin + '/worksheets/arabic-packing-list');
  await captureInstalled('installed-pwa-worksheet');
  await app.getByRole('button', { name: 'שמירה באוסף', exact: true }).click();
  await app.locator('dialog[open]').waitFor();
  await captureInstalled('installed-pwa-registration');
  await writeFile(destination + '/installed-evidence.json', JSON.stringify({ release: release.release, manifestId, registration, pages }, null, 2));
} finally { await profile.close(); }

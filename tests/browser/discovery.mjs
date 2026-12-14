// Read public HTML without running tags, creating accounts or recording synthetic visits.
// Also usable as a post-deployment check with optional changed public paths.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const site = "https://kitaalef.com";
export async function verifyDiscovery(browser, base, changed = []) {
  const origin = new URL(base).origin;
  assert.ok(origin === site || ["localhost", "127.0.0.1"].includes(new URL(origin).hostname));
  const page = await browser.newPage({ serviceWorkers: "block" });
  await page.route("**/*", route => route.abort());
  async function read(path) {
    assert.equal(new URL(path, origin).origin, origin);
    const result = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(45000) });
    assert.equal(result.status, 200, path);
    if (path.startsWith("/api/")) assert.match(result.headers.get("x-robots-tag") || "", /noindex/i, path);
    else assert.doesNotMatch(result.headers.get("x-robots-tag") || "", /noindex/i, path);
    return result.text();
  }
  async function locations(path) {
    const xml = await read(path);
    const links = await page.evaluate(text => {
      const doc = new DOMParser().parseFromString(text, "application/xml");
      if (doc.querySelector("parsererror")) throw Error("Invalid sitemap XML");
      return Array.from(doc.querySelectorAll("loc"), e => e.textContent);
    }, xml);
    for (const link of links) {
      const url = new URL(link);
      assert.equal(link, site + url.pathname, "Expected a production URL without tracking parameters");
      assert.doesNotMatch(url.pathname, /^\/(?:admin|api|account|classroom)(?:\/|$)/);
    }
    assert.equal(new Set(links).size, links.length, path);
    return links.map(link => new URL(link).pathname);
  }
  async function html(path) {
    return page.evaluate(text => {
      const doc = new DOMParser().parseFromString(text, "text/html");
      const anchors = selector => Array.from(doc.querySelectorAll(selector), a => a.getAttribute("href"));
      return {
        visibleCounters: Array.from(doc.querySelectorAll(".home-stats > *"), e => e.textContent.trim()),
        stats: Array.from(doc.querySelectorAll(".home-stats a"), a => [
          a.getAttribute("href"), Number(a.querySelector("strong")?.textContent.replaceAll(",", "")),
        ]),
        games: anchors(".hub-games .resource-grid a"),
        editorialImage: doc.querySelector(".story-hero img")?.getAttribute("src"),
        canonical: anchors('link[rel="canonical"]'),
        robots: Array.from(doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]'), el => el.content).join(" "),
        described: Boolean(doc.title.trim() && doc.querySelector("h1")?.textContent.trim() &&
          doc.querySelector('meta[name="description"]')?.content.trim()),
      };
    }, await read(path));
  }
  try {
    const maps = await locations("/sitemap.xml");
    assert.ok(maps.length >= 14);
    const paths = new Set(), games = new Set();
    for (const map of maps) {
      assert.match(map, /^\/sitemaps\/[\w-]+\.xml$/);
      for (const path of await locations(map)) {
        paths.add(path);
        if (/^\/sitemaps\/games(?:-\d+)?\.xml$/.test(map) && path !== "/games") games.add(path);
      }
    }
    const directory = (await html("/games")).games;
    assert.equal(new Set(directory).size, directory.length);
    assert.deepEqual(new Set(directory), games, "The games directory and games sitemap differ");
    const details = prefix => [...paths].filter(path => path.startsWith(prefix + "/") &&
      path.split("/").length === 3);
    const sheets = JSON.parse(await read("/api/learning/worksheet-coverage")).worksheets;
    // Collection hubs also live in the worksheet sitemap. Only individual sheets count.
    const sheetPaths = new Set(sheets.map(row => "/worksheets/" + row.slug));
    assert.equal(sheetPaths.size, sheets.length);
    for (const path of sheetPaths) assert.ok(paths.has(path), path);
    const expected = {
      "/learn": details("/learn").length,
      "/worksheets": sheetPaths.size,
      "/magazine": details("/magazine").length,
      "/coloring": details("/coloring").length,
      "/games": games.size,
    };
    const { stats, visibleCounters } = await html("/");
    console.log("Public inventory", expected, "Homepage", visibleCounters);
    for (const [path, count] of Object.entries(expected)) assert.ok(count > 0 && paths.has(path), path);
    assert.equal(stats.length, 5, "Five linked public counters required");
    assert.deepEqual(Object.fromEntries(stats), expected);
    const inspectedImages = new Set();
    for (const path of changed) {
      assert.ok(paths.has(path), "Missing from sitemap: " + path);
      const info = await html(path);
      assert.deepEqual(info.canonical, [site + path]);
      assert.doesNotMatch(info.robots, /\b(noindex|none)\b/i, path);
      if (/^\/(?:ar\/|en\/|ru\/)?news\/(?!editorial$)[a-z0-9-]+$/.test(path)) {
        const slug = path.split("/").at(-1);
        const image = new URL(info.editorialImage, site);
        assert.equal(image.origin, site);
        assert.equal(image.pathname, "/media/editorial/" + slug + "/wide.webp");
        if (!inspectedImages.has(image.href)) {
          const result = await fetch(origin + image.pathname + image.search, {
            redirect: "manual", signal: AbortSignal.timeout(45000),
          });
          assert.equal(result.status, 200, image.pathname);
          assert.match(result.headers.get("content-type") || "", /^image\/webp/, image.pathname);
          assert.doesNotMatch(result.headers.get("x-robots-tag") || "", /noindex|none/i, image.pathname);
          await result.body?.cancel();
          inspectedImages.add(image.href);
        }
      }
      assert.ok(info.described, "Missing title, heading or description: " + path);
    }
    console.log("Checked", maps.length, "sitemaps and", changed.length, "requested pages. Indexing unverified.");
  } finally {
    await page.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium" });
  try {
    await verifyDiscovery(browser, process.env.APP_URL || site, process.argv.slice(2));
  } finally {
    await browser.close();
  }
}

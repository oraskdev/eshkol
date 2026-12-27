import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const slug = "georgia-grow-back-campus-design";
const langs = ["he", "ar", "en", "ru"];

export async function checkMap(browser, base) {
  const origin = new URL(base).origin;
  assert.ok(["localhost", "127.0.0.1", "kitaalef.com"].includes(new URL(origin).hostname));
  const context = await browser.newContext({ serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await page.context().addCookies([{ url: origin, name: "kita_traffic_v1", value: "essential" }]);
    await page.route("**/*", route => route.request().url().startsWith(origin + "/") && route.request().method() === "GET" ? route.continue() : route.abort());
    for (const lang of langs) {
      const path = (lang === "he" ? "" : "/" + lang) + "/news/" + slug;
      const url = origin + path;
      const response = await page.goto(url, {waitUntil: "domcontentloaded"});
      assert.equal(response.status(), 200, path);
      const lab = page.locator("#planting-map");
      await lab.locator("fieldset:enabled").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await lab.evaluate(el => el.closest("[lang]").lang), lang);
      const boxes = lab.getByRole("checkbox");
      assert.equal(await boxes.count(), 3);
      const counts = async (trees, sites) => {
        assert.deepEqual(await lab.locator("output bdi").allTextContents(), [String(trees), String(sites)]);
        const marks = await lab.locator("li b").allTextContents();
        assert.equal(marks.filter(m => m === "●").length, trees);
        assert.equal(marks.filter(m => m === "▲").length, sites);
      };
      for (const width of [320,390,430,768,1440]) {
        await page.setViewportSize({width, height:800});
        await counts(4,3);
        await boxes.first().focus();
        await page.keyboard.press("Space");
        await counts(5,2);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Space");
        await counts(6,1);
        assert.deepEqual(await lab.locator("li b").allTextContents(), ["●","●","●","▲","●","●","●"]);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        assert.equal(await lab.locator("details[open]").count(),1);
        assert.ok(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().left >= -1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
          Array.from(el.querySelectorAll("label")).every(l => l.getBoundingClientRect().height >= 44)));
        if (width === 320) {
          const print = await context.newPage();
          try {
            const html = await lab.evaluate(el => {
              const copy = el.cloneNode(true);
              copy.querySelectorAll("input").forEach((input,i) => input.toggleAttribute("checked", el.querySelectorAll("input")[i].checked));
              return '<html dir="'+getComputedStyle(el).direction+'"><head>' +
                Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map(l => '<link rel="stylesheet" href="'+l.href+'">').join("") +
                '</head><body>'+copy.outerHTML+'</body></html>';
            });
            await print.setContent(html);
            await print.evaluate(() => document.fonts.ready);
            const pdf = await print.pdf({format:"A4",printBackground:true});
            const text = execFileSync("pdftotext", ["-", "-"], {input:pdf,encoding:"utf8"});
            assert.equal(text.split("\f").filter(x=>x.trim()).length, 1);
            assert.match(text,/6/);
            assert.match(text,/1/);
          } finally { await print.close(); }
        }
        await lab.locator("summary").focus();
        await page.keyboard.press("Enter");
        await boxes.nth(1).check();
        await counts(7,0);
        for (const box of await boxes.all()) await box.uncheck();
      }
      await counts(4,3);
      console.log("Planting map",lang,"5 widths, keyboard, four totals, reset and A4 passed");
    }
  } finally { await context.close(); }
}

// Only the isolated browser suite may seed a fixture. Never edit a prior publication.
export async function verifyPlantingMap(browser, base, db) {
  assert.ok(["localhost","127.0.0.1"].includes(new URL(base).hostname));
  const notices = JSON.parse(readFileSync("content/news/education-notices.json","utf8"));
  const {title,intro,sections,resource,url,announcedAt} = notices.find(x=>x.slug===slug);
  await db.publication.create({data:{
    slug,title,intro,sections,resource,publishedAt:new Date(),status:"PUBLISHED",
    origin:"test",category:"education",channel:"news",version:"1",
    evidence:[{url,published:announcedAt,retrieved:announcedAt}]
  }});
  try { await checkMap(browser, base); }
  finally { await db.publication.delete({where:{slug}}); }
}

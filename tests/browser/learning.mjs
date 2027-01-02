import { verifyEnglishPrint } from "./english-print.mjs";
import { verifyNoticeFocus } from "./notice-focus.mjs";
import { verifyNewsHeadlines } from "./news-headlines.mjs";
import { verifyOriginalPrice } from "./original-price.mjs";
import { verifyCampus } from "./campus.mjs";
import { verifyExposure } from "./exposure.mjs";
import { verifyForecast } from "./forecast.mjs";
import { verifyEnergyShift } from "./energy-shift.mjs";
import { verifyPlantingMap } from "./planting-map.mjs";
import { verifyPriceSteps } from "./price-steps.mjs";
import { verifyArcadeAccess } from "./arcade-access.mjs";
import { verifyMosaicLab } from "./mosaic-lab.mjs";
import { verifySlopeLab } from "./slope-lab.mjs";
import { verifyLineLab } from "./line-lab.mjs";
import { verifyChanceLab } from "./chance-lab.mjs";
import { verifySearchCards } from "./search-cards.mjs";
import { verifySortingPredictions } from "./sorting-predictions.mjs";
import { verifyBinarySwitches } from "./binary-switches.mjs";
import { verifyRatioLab } from "./ratio-lab.mjs";
import { verifyDivisionLab } from "./division-lab.mjs";
import { verifyDecimalGrids } from "./decimal-grids.mjs";
import { verifyFractionStrips } from "./fraction-strips.mjs";
import { verifyFractionLines } from "./fraction-lines.mjs";
import { verifyFractionGroups } from "./fraction-groups.mjs";
import { verifyGraphBuilder } from "./graph-builder.mjs";
import { verifyCompareRectangles } from "./compare-rectangles.mjs";
import { verifyExchangeLab } from "./exchange-lab.mjs";
import { verifyShareLab } from "./share-lab.mjs";
import { verifyGroupLab } from "./group-lab.mjs";
import { verifyChangeLab } from "./change-lab.mjs";
import { verifyMinuteLab } from "./minute-lab.mjs";
import assert from "node:assert/strict";
import { verifyPairLab } from "./pair-lab.mjs";
import { verifyDiscovery } from "./discovery.mjs";
import jsQR from "jsqr";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chromium, devices, request } from "playwright-core";
import { PrismaClient } from "@prisma/client";

const base = process.env.APP_URL || "http://127.0.0.1:3191";
const dbUrl = process.env.DATABASE_URL;
if (
  !["localhost", "127.0.0.1"].includes(new URL(base).hostname) ||
  !dbUrl ||
  !["localhost", "127.0.0.1"].includes(new URL(dbUrl).hostname) ||
  !/test|preview/.test(new URL(dbUrl).pathname)
)
  throw new Error("Use an isolated local test server and test database.");
const db = new PrismaClient(),
  suffix = randomUUID();
const secret = "test-only-learning-password-" + suffix;
const subject = "/learn/median?from=library#example",
  pdfPath = "/api/learning/file?slug=median";
const options = {
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  headless: !process.env.DISPLAY,
  args: ["--no-sandbox"],
};
const browser = await chromium.launch(options);
const actions = [
  "download",
  "print",
  "share",
  "rate",
  "save",
  "generate",
  "solve",
  "play",
  "ai",
  "report",
  "send",
  "calculate",
  "account",
];
async function emailForm(page, email, login = false) {
  const form = page.locator("dialog[open]");
  if (login)
    await form.getByRole("button", { name: "כבר יש לי חשבון" }).click();
  await form.locator("[name=email]").fill(email);
  await form.locator("[name=password]").fill(secret);
  if (!login) await form.locator("[type=checkbox]").check();
  await form.locator("button.market-button").click();
  await form.waitFor({ state: "hidden" });
}
async function browse(page) {
  let gameCount;
  for (const path of ["/magazine", "/magazine/category/enrichment"]) {
    const res = await page.goto(base + path + "?q=book&q=math");
    assert.equal(res.status(), 200);
    assert.equal(res.headers()["x-robots-tag"], "noindex, follow");
    assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, follow");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://kitaalef.com" + path);
    assert.equal(await page.locator('.library-filter input[name="q"]').inputValue(), "book");
  }
  for (const path of [
    "/",
    "/kindergarten",
    "/worksheets?q=no-match",
    "/calendars?institution=huji",
    "/games",
    subject,
  ]) {
    assert.equal((await page.goto(base + path)).status(), 200);
    await page.locator("h1").waitFor();
    if (path === "/") {
      gameCount = Number(await page.locator('.home-stats a[href="/games"] strong').innerText());
      assert.ok(gameCount > 0);
    }
    if (path === "/games") {
      const links = await page.locator(".hub-games .resource-grid a").evaluateAll(items => items.map(a => a.pathname));
      assert.equal(new Set(links).size, gameCount, "homepage count matches distinct playable links");
    }
    assert.equal(await page.locator("dialog[open]").count(), 0);
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.evaluate(() => window.scrollTo(0, 0));
  assert.equal(await page.locator("dialog[open]").count(), 0);
}
async function entry(
  context,
  page,
  email,
  action = "שמירה באוסף",
  login = false,
) {
  await browse(page);
  const button = page.getByRole("button", { name: action, exact: true });
  await button.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY),
    url = page.url();
  await button.click();
  await page.locator("dialog[open]").waitFor();
  await page.getByRole("button", { name: "סגירה והמשך גלישה" }).click();
  assert.equal(page.url(), url);
  assert.ok(
    Math.abs((await page.evaluate(() => scrollY)) - y) < 4,
    "dismissal keeps scroll",
  );
  await button.click();
  await emailForm(page, email, login);
  await page.locator(".learn-result").locator("p,a").first().waitFor();
  assert.equal(page.url(), url);
  const cookie = (await context.cookies()).find(
    (c) => c.name === "kita_learning_session",
  );
  assert.ok(
    cookie?.httpOnly &&
      cookie.secure &&
      cookie.sameSite === "Lax" &&
      cookie.expires > Date.now() / 1000 + 86400,
  );
  if (action === "הדפסה") {
    const print = page.getByRole("link", { name: "פתיחת הדף להדפסה" });
    await print.waitFor();
    assert.match(await print.getAttribute("href"), /mode=print/);
  }
  await page.reload();
  assert.equal(
    (await (await context.request.get(base + "/api/learning/auth")).json())
      .signedIn,
    true,
  );
}
const existing = suffix + "@example.invalid";
let profile;
try {
  for (const [path, accept, essential] of [
    ["/en", "Allow visitor analytics", "Essential only"],
    ["/ar", "السماح بإحصاءات الزيارات", "الملفات الضرورية فقط"],
    ["/ru", "Разрешить статистику посещений", "Только необходимые"],
  ]) {
    const visit = await browser.newContext({ ...devices["Desktop Chrome"], serviceWorkers: "block" });
    try {
      const tab = await visit.newPage();
      // Keep this first-party consent check independent of external tag services.
      await tab.route(/^https:\/\//, route => route.abort());
      const requests = [];
      tab.on("request", req => {
        if (new URL(req.url()).pathname === "/api/track") requests.push(req.postDataJSON());
      });
      assert.equal((await tab.goto(base + path)).status(), 200);
      assert.equal(await tab.locator("html").getAttribute("lang"), path.slice(1));
      await tab.getByRole("button", { name: essential, exact: true }).click();
      await tab.reload();
      await tab.locator(".market-footer .settings-link").click();
      assert.equal(requests.length, 0);
      const recorded = tab.waitForResponse(res => new URL(res.url()).pathname === "/api/track" &&
        res.request().postDataJSON()?.kind === "view");
      await tab.getByRole("button", { name: accept, exact: true }).click();
      assert.equal((await recorded).status(), 204);
      assert.deepEqual(requests.filter(r => r.kind === "view").map(r => r.path), [path]);
      const cookie = (await visit.cookies()).find(c => c.name === "kita_public_day");
      assert.ok(cookie);
      assert.equal(await db.pageView.count({where:{visitor:cookie.value,path}}), 1);
    } finally {
      await visit.close();
    }
  }
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage(),
    req = context.request;
  await page.goto(base + "/tools/survey-overlap");
  await page.getByRole("button", { name: /חישוב עם הנתונים שלי/ }).click();
  await page.getByRole("button", { name: "חישוב", exact: true }).click();
  await page.getByRole("dialog", { name: /^חישוב עם הנתונים שלי · כמה משתתפים/ }).waitFor();
  await page.keyboard.press("Escape");
  const post = (action, value, slug = "median") =>
    req.post(base + "/api/learning/action", { data: { slug, action, value } });
  for (const action of actions.filter(name => name !== "share"))
    assert.equal((await post(action)).status(), 401, action);
  // A link to a public page is not worth an account: guests share it, and nothing is stored for them.
  const guestShare = await post("share");
  assert.equal(guestShare.status(), 200);
  assert.match(await guestShare.text(), /https:\/\/kitaalef.com\/learn\/median/);
  for (const mode of ["download", "print"])
    assert.equal(
      (await req.get(base + pdfPath + "&mode=" + mode)).status(),
      401,
    );
  await verifyGroupLab(browser, base);
  await verifyShareLab(browser, base);
  await verifyExchangeLab(browser, base);
  await verifyGraphBuilder(browser, base);
  await verifyFractionGroups(browser, base);
  await verifyFractionLines(browser, base);
  await verifyFractionStrips(browser, base);
  await verifyDecimalGrids(browser, base);
  await verifyDivisionLab(browser, base);
  await verifyNoticeFocus(browser, base);
  await verifyEnglishPrint(browser, base);
  await verifyRatioLab(browser, base);
  await verifyBinarySwitches(browser, base);
  await verifySortingPredictions(browser, base);
  await verifySearchCards(browser, base);
  await verifyChanceLab(browser, base);
  await verifyLineLab(browser, base);
  await verifyMosaicLab(browser, base);
  await verifyPriceSteps(browser, base);
  await verifyArcadeAccess(browser, base);
  await verifySlopeLab(browser, base);
  await verifyCompareRectangles(browser, base);
  await verifyChangeLab(browser, base);
  await verifyMinuteLab(browser, base);
  await verifyPlantingMap(browser, base, db);
  await verifyCampus(browser, base, db);
  await verifyOriginalPrice(browser, base, db);
  await verifyNewsHeadlines(browser, base, db);
  await verifyExposure(browser, base, db);
  await verifyForecast(browser, base, db);
  await verifyEnergyShift(browser, base, db);
  await verifyPairLab(browser, base);
  await verifyDiscovery(browser, base, [
    "/learn/fraction-benchmark", "/learn/equivalent-fractions-number-line",
    "/learn/equal-groups-times-story", "/learn/division-question-units",
    "/learn/change-from-twenty-shekels", "/learn/change-from-fifty-count-up",
    "/learn/elapsed-minutes-within-hour", "/learn/minutes-to-next-hour",
    "/learn/even-odd-pairs", "/learn/odd-plus-odd-makes-even",
    "/learn/near-doubles-add-one", "/learn/equals-sign-both-sides",
    "/learn/number-line-hops-to-twenty", "/learn/skip-count-by-fives-ones-digit",
    "/games/ten-bus", "/learn/make-ten-bridge-addition", "/learn/subtract-down-through-ten",
    "/parents/mishpahton", "/parents/gan-prati", "/parents/gan-trom-trom-hova",
    "/parents/gan-trom-hova", "/parents/gan-hova", "/parents/kita-alef",
    "/parents/kita-bet", "/parents/kita-gimel",
  ]);
  // The sitemap crawl uses its own cookie jar: opening /ru/... or /ar/... remembers that
  // language (kita_locale), which would otherwise switch the browsing session below.
  const crawl = await request.newContext();
  for (const path of ["/api/learning/preview/ws-fair-share-workshop", "/learn?q=", "/en/news?q="]) {
    const response = await crawl.get(base + path);
    assert.equal(response.status(), 200, path);
    assert.match(response.headers()["x-robots-tag"] || "", /^noindex\b/i, path);
  }
  const locations = async (path) =>
    [
      ...(await (await crawl.get(base + path)).text()).matchAll(
        /<loc>(.*?)<\/loc>/g,
      ),
    ].map((m) => new URL(m[1]).pathname);
  const maps = await locations("/sitemap.xml"),
    paths = new Set((await Promise.all(maps.map(locations))).flat());
  const magazine = (await Promise.all(maps.filter(path=>/^\/sitemaps\/magazine(?:-[0-9]+)?\.xml$/.test(path)).map(locations))).flat();
  assert.ok(magazine.length >= 250);
  assert.equal(
    magazine.length,
    await db.publication.count({
      where: {
        channel: "magazine",
        status: "PUBLISHED",
        publishedAt: { lte: new Date() },
      },
    }),
  );
  for (const path of paths) {
    const row = await crawl.get(base + path);
    assert.equal(row.status(), 200, path);
    assert.match(row.headers()["x-robots-tag"] || "", /^index/);
    const html = await row.text();
    assert.match(html, /<h1/);
    if (magazine.includes(path)) {
      assert.ok(
        html.includes(
          'rel="canonical" href="https://kitaalef.com' + path + '"',
        ),
        path,
      );
      assert.ok((html.match(/<h2/g) || []).length >= 4, path);
      assert.match(html, /BlogPosting/);
    }
    await row.dispose();
  }
  await crawl.dispose();
  assert.ok(
    paths.size > 290 &&
      ![...paths].some((p) => /^\/(admin|world|api|dashboard)/.test(p)),
  );
  await entry(context, page, existing);
  for (const zone of ["/world", "/parent", "/teacher", "/admin/learning"]) {
    const row = await req.get(base + zone, { maxRedirects: 0 });
    assert.ok([303, 307, 308].includes(row.status()), zone);
  }
  assert.match(
    await (await post("share")).text(),
    /https:\/\/kitaalef.com\/learn\/median/,
  );
  await post("save");
  await post("rate", "3");
  await post("rate", "4");
  const id = (
    await db.learningAccount.findUniqueOrThrow({ where: { email: existing } })
  ).id;
  const items = await db.learningItem.findMany({
    where: { accountId: id, slug: "median" },
  });
  assert.equal(items.length, 1);
  assert.equal(items[0].rating, 4);
  assert.equal(items[0].saved, true);
  const question = await (await post("solve")).json();
  const done = await req.post(base + "/api/learning/action", {
    data: {
      slug: "median",
      action: "solve",
      value: "6",
      challenge: question.challenge,
    },
  });
  assert.match(await done.text(), /נכון/);
  assert.equal(
    (await (await post("play", null, "first-grade-app")).json()).cards.length,
    6,
  );
  assert.match(
    await (await post("calculate", "80,100,60", "weighted-grade")).text(),
    /88/,
  );
  assert.match(await (await post("generate", "כרטיסי חזרה")).text(), /חזית/);
  assert.match(await (await post("ai")).text(), /רמז/);
  assert.equal((await post("send", "disabled")).status(), 403);
  await db.learningAccount.update({
    where: { id },
    data: { verifiedAt: new Date() },
  });
  await req.post(base + "/api/learning/account", {
    data: { mode: "receive", enabled: true },
  });
  const shared = (await db.learningAccount.findUniqueOrThrow({ where: { id } }))
    .shareCode;
  assert.equal((await post("send", shared)).status(), 200);
  assert.equal((await req.get(base + pdfPath + "&mode=print")).status(), 403);
  const signed = async (action, value, slug) =>
    (await (await post(action, value, slug)).json()).file;
  const printLink = await signed("print", undefined, "median");
  assert.equal(
    (
      await req.get(
        base + printLink.replace("slug=median", "slug=weekly-budget"),
      )
    ).status(),
    403,
  );
  const print = await req.get(base + printLink);
  assert.equal(print.status(), 200);
  assert.match(print.headers()["cache-control"], /no-store/);
  assert.match(print.headers()["content-disposition"], /^inline/);
  const pdf = await print.body();
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  const pdfText = execFileSync("pdftotext", ["-", "-"], {
    input: pdf,
    encoding: "utf8",
  });
  assert.equal((pdfText.match(/kitaalef\.com/gi) || []).length, 2);
  assert.match(pdfText, /KitaAlef/);
  for (const n of [1, 2]) {
    const raster = execFileSync(
      "pdftoppm",
      ["-f", String(n), "-l", String(n), "-r", "96", "-png", "-"],
      { input: pdf, maxBuffer: 1024 * 1024 * 16 },
    );
    const { data, info } = await sharp(raster)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      "https://kitaalef.com/learn/median",
    );
  }
  for (const format of ["pptx", "png", "ics"]) {
    const f = await req.get(
      base + (await signed("download", format, "school-year")),
    );
    assert.equal(f.status(), 200, format);
    const bytes = await f.body();
    if (format === "ics") assert.match(bytes.toString(), /BEGIN:VEVENT/);
    else if (format === "png")
      assert.equal(bytes.subarray(1, 4).toString(), "PNG");
    else assert.equal(bytes.subarray(0, 2).toString(), "PK");
  }
  assert.equal(
    (
      await req.get(base + (await signed("download", "pdf", "school-year")))
    ).status(),
    200,
  );
  await page.goto(base + "/dashboard");
  await page.getByText(existing).waitFor();
  await req.post(base + "/api/learning/auth", { data: { mode: "logout" } });
  assert.equal((await req.get(base + pdfPath)).status(), 401);
  await context.close();
  console.log(
    "Desktop, public SEO, all action guards, PDFs and classroom isolation passed.",
  );

  const mobile = await browser.newContext({ ...devices["Pixel 7"] }),
    phone = await mobile.newPage();
  await entry(mobile, phone, existing, "שמירה באוסף", true);
  assert.ok(
    await phone.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  await mobile.request.post(base + "/api/learning/auth", {
    data: { mode: "logout" },
  });
  // Intercept the external provider UI only. The real callback, cookies, session and
  // code exchange run in the local test server, using the server-side fixture.
  await mobile.addCookies([
    { name: "kita_traffic_v1", value: "allow", url: base },
  ]);
  let allow = false,
    startY;
  await phone.route(
    "https://accounts.google.com/o/oauth2/v2/auth**",
    async (route) => {
      const provider = new URL(route.request().url()),
        callback = new URL(provider.searchParams.get("redirect_uri"));
      callback.searchParams.set("state", provider.searchParams.get("state"));
      if (allow) callback.searchParams.set("code", "fixture-" + suffix);
      else callback.searchParams.set("error", "access_denied");
      await route.fulfill({
        status: 302,
        headers: { location: callback.href },
        body: "",
      });
    },
  );

  const rate = phone.getByRole("button", { name: "דירוג", exact: true });
  await rate.scrollIntoViewIfNeeded();
  startY = await phone.evaluate(() => scrollY);
  await rate.click();
  await phone.getByRole("radio", { name: "2 מתוך 5" }).check();
  await phone.getByRole("button", { name: "שמירת הדירוג" }).click();
  const form = phone.locator("dialog.learn-auth[open]");
  await form.locator("[type=checkbox]").check();
  await form.getByText("המשך עם Google").click();
  await form.getByRole("alert").waitFor();
  assert.equal(phone.url(), base + subject);
  await form.getByRole("button", { name: "סגירה והמשך גלישה" }).click();
  assert.ok(
    Math.abs((await phone.evaluate(() => scrollY)) - startY) < 5,
    "OAuth cancel preserves scroll, expected " +
      startY +
      " actual " +
      (await phone.evaluate(() => scrollY)),
  );
  allow = true;
  await rate.click();
  assert.equal(
    await phone.getByRole("radio", { name: "2 מתוך 5" }).isChecked(),
    true,
  );
  await phone.getByRole("button", { name: "שמירת הדירוג" }).click();
  await form.locator("[type=checkbox]").check();
  await form.getByText("המשך עם Google").click();
  await phone.locator(".learn-result").getByText("הדירוג נשמר.").waitFor();
  assert.equal(phone.url(), base + subject);

  assert.ok(
    Math.abs((await phone.evaluate(() => scrollY)) - startY) < 5,
    "OAuth success preserves scroll, expected " +
      startY +
      " actual " +
      (await phone.evaluate(() => scrollY)),
  );
  const googleAccount = await db.learningAccount.findUniqueOrThrow({
    where: { googleSub: "fixture-" + suffix },
  });
  assert.equal(
    (
      await db.learningItem.findFirstOrThrow({
        where: { accountId: googleAccount.id },
      })
    ).rating,
    2,
  );
  assert.ok(
    await db.learningConversion.count({
      where: { action: "rate", stage: "registered", count: { gt: 0 } },
    }),
  );
  await mobile.close();
  console.log(
    "Mobile email login, Google success and cancellation with selected rating, scroll, URL and consented conversion passed.",
  );

  const installed = process.env.PWA_TEST_MODE === "installed";
  profile = await chromium.launchPersistentContext("", {
    ...options,
    viewport: null,
    args: [...options.args, ...(installed ? [] : ["--app=" + base + "/"])],
  });
  const tab = profile.pages()[0] || (await profile.newPage());
  await tab.goto(base + "/");
  await tab.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  let app = tab;
  if (installed) {
    const cdp = await profile.newCDPSession(tab);
    await cdp.send("PWA.install", { manifestId: base + "/" });
    // Recent Chrome opens a CDP-installed app in a browser tab unless the user setting says
    // otherwise; a real home-screen install opens standalone, so ask for that explicitly.
    await cdp.send("PWA.changeAppUserSettings", {
      manifestId: base + "/",
      displayMode: "standalone",
    });
    const opened = profile.waitForEvent("page");
    await cdp.send("PWA.launch", { manifestId: base + "/" });
    app = await opened;
  }
  assert.equal(
    await app.evaluate(() => matchMedia("(display-mode: standalone)").matches),
    true,
    "real standalone display mode",
  );
  await entry(profile, app, existing, "הדפסה", true);

  await app.goto(base + "/dashboard");
  await app.getByText(existing).waitFor();
  assert.equal(
    await app.evaluate(async () => {
      for (const name of await caches.keys())
        if (
          (await (await caches.open(name)).keys()).some((r) =>
            r.url.includes("/api/learning"),
          )
        )
          return true;
      return false;
    }),
    false,
  );
  await profile.setOffline(true);
  await app.goto(base + "/worksheets");
  assert.match(await app.locator("body").innerText(), /חיבור|אינטרנט/);
  console.log(
    (installed ? "Installed PWA" : "Standalone app window") +
      ": anonymous browsing, dismissal, email resume, print continuation, session, service worker and offline fallback passed.",
  );
} finally {
  await profile?.close();
  await browser.close();
  await db.learningAccount.deleteMany({
    where: {
      email: { in: [existing, "fixture-" + suffix + "@example.invalid"] },
    },
  });
  await db.$disconnect();
}

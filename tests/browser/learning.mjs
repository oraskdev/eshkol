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
  for (const action of actions)
    assert.equal((await post(action)).status(), 401, action);
  for (const mode of ["download", "print"])
    assert.equal(
      (await req.get(base + pdfPath + "&mode=" + mode)).status(),
      401,
    );
  await verifyGroupLab(browser, base);
  await verifyChangeLab(browser, base);
  await verifyMinuteLab(browser, base);
  await verifyPairLab(browser, base);
  await verifyDiscovery(browser, base, [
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

// One-time anonymous deployment audit for #554 on the evidence branch.
if (process.env.GITHUB_HEAD_REF === 'receipts59') {
  const site = 'https://kitaalef.com';
  const target = 'da6947884943afaf42ba7fdfc448d5ff66314d51';
  const output = (name, data) => console.log('G8-proof', name, JSON.stringify(data));
  const read = async path => {
    const res = await fetch(site + path, {redirect:'manual',signal:AbortSignal.timeout(35000)});
    assert.equal(res.status,200,path);
    return res;
  };
  const progress = async () => (await read('/api/editorial/progress')).json();
  const start = await progress();
  assert.equal(start.release,target);
  output('release',{sha:start.release,counts:start.acceptanceCounts});
  const {readFileSync} = await import('node:fs');
  const {createHash} = await import('node:crypto');
  const json = path => JSON.parse(readFileSync(path,'utf8'));
  const load = key => json('src/lib/learning/'+key+'.json');
  const lesson = 'merging-sources-grade-eight';
  const sheets = load('worksheet-index').filter(w=>w.topic===lesson);
  const ids = sheets.map(w=>w.slug);
  const paths = ['/learn/'+lesson,...ids.map(s=>'/worksheets/'+s)];
  const answers = load('worksheet-answers');
  assert.equal(ids.length,10);
  const child = await chromium.launch(options);
  const failures = [];
  const task = async (label,run) => {
    try { await run(); output(label,true); }
    catch(e){ failures.push(label);output(label,{failed:true,reason:String(e.message).split('\n')[0].slice(0,100)}); }
  };
  const query = (band,subject,level='')=>'/worksheets?'+new URLSearchParams({band,subject,...(level?{level}:{})});
  const name='עברית ואוריינות';
  const byGrade = query('ח',name);
  const publicContext = await child.newContext({serviceWorkers:'block',reducedMotion:'reduce'});
  await publicContext.route('**/*',r=>r.request().method()==='GET'&&r.request().url().startsWith(site+'/')?r.continue():r.abort());
  const doc = await publicContext.newPage();
  doc.setDefaultTimeout(15000);
  const html = async path=>{
    const content=await (await read(path)).text();
    await doc.evaluate(t=>{window.captured=new DOMParser().parseFromString(t,'text/html')},content);
  };
  const hrefs = () => doc.evaluate(()=>Array.from(window.captured.querySelectorAll('a[href]'),a=>a.getAttribute('href')));
  const coverage=await (await read('/api/learning/worksheet-coverage')).json();
  await task('audit',async()=>{
    execFileSync('python3',['scripts/editorial/audit-worksheet-coverage.py','--output','/tmp/w59.json'],{timeout:90000});
    const v=json('/tmp/w59.json'),before=json('content/completion/worksheet-eligible-status.json');
    const delta = key=>v[key].filter((r,i)=>JSON.stringify(r)!==JSON.stringify(before[key][i]));
    assert.deepEqual(v.eligibleSubjectsByBand,before.eligibleSubjectsByBand);
    assert.deepEqual(v.curriculumReviewByBand,before.curriculumReviewByBand);
    assert.equal(delta('cells').length,8);
    assert.equal(delta('allLevels').length,2);
    const info={...v,cells:delta('cells'),allLevels:delta('allLevels'),subjects:undefined,eligibleSubjectsByBand:undefined,curriculumReviewByBand:undefined,
      reviewOnlyCount:Object.values(v.curriculumReviewByBand).flat().length,missingLevelPlacements:v.cells.reduce((s,r)=>s+Math.max(10-r[3],0),0)};
    output('counts',info);
  });
  await task('discovery',async()=>verifyDiscovery(child,site,paths));
  await task('dates',async()=>{
    for(const map of ['learning','worksheets']){
      const xml=await (await read('/sitemaps/'+map+'.xml')).text();
      const rec=await doc.evaluate(x=>Object.fromEntries(Array.from(new DOMParser().parseFromString(x,'text/xml').querySelectorAll('url'),u=>[u.querySelector('loc')?.textContent,u.querySelector('lastmod')?.textContent])),xml);
      for(const path of paths.filter(p=>p.startsWith(map==='learning'?'/learn/':'/worksheets/')))assert.equal(rec[site+path],'2026-12-15',path);
    }
  });
  await task('filters',async()=>{
    for(const [n,l] of ['',...coverage.levels].entries()){
      await html(query('ח',name,l));
      assert.ok(await doc.evaluate(()=>window.captured.querySelector('meta[name=robots]')?.content.includes('noindex')));
      const matches=await doc.evaluate(()=>Array.from(window.captured.querySelectorAll('[data-worksheet]'),x=>x.getAttribute('href')));
      assert.deepEqual(matches.sort(),ids.map(k=>'/worksheets/'+k+(n?'#stage-'+n:'')).sort());
    }
    for(const band of ['ז','ט','י']){
      await html(query(band,name));
      assert.ok(!(await hrefs()).some(a=>paths.includes(a.split('#')[0])&&a.startsWith('/worksheets/')));
    }
    for(const key of ids){
      const r=coverage.worksheets.find(w=>w.slug===key);
      assert.equal(r.band,'ח');assert.deepEqual(r.levels,coverage.levels);assert.deepEqual([...r.subjects].sort(),['עברית',name]);
    }
  });
  await task('catalogs',async()=>{
    for(const path of [paths[0],'/worksheets/grades/8',byGrade.replace('worksheets','learn')]){
      await html(path);const links=await hrefs();
      assert.ok(ids.every(id=>links.includes('/worksheets/'+id)),path);
    }
    for(const w of sheets){
      await html('/worksheets?'+new URLSearchParams({q:w.title}));
      assert.ok((await hrefs()).includes('/worksheets/'+w.slug),w.slug);
    }
  });
  await task('pages',async()=>{
    for(const w of sheets){
      await html('/worksheets/'+w.slug);
      const fields=await doc.evaluate(()=>{const d=window.captured;return [d.querySelector('h1')?.textContent,d.body.textContent,d.querySelectorAll('.worksheet-stages li').length,d.querySelectorAll('table.worksheet-data-table tbody tr th[scope=row]').length]});
      assert.equal(fields[0],w.title);assert.equal(fields[2],4);assert.equal(fields[3],3);
      const clean=x=>x.replace(/[^א-ת0-9]/g,'');
      assert.ok(clean(fields[1]).includes(clean(w.method)));
      for(const item of answers[w.slug]){
        assert.ok(clean(fields[1]).includes(clean(item.prompt)));
        assert.ok(!clean(fields[1]).includes(clean(item.why)));
      }
      const links=await hrefs();assert.ok(links.includes(paths[0]));assert.ok(!links.some(l=>l.includes('/api/learning/file')));
    }
  });
  await task('previews',async()=>{
    for(const id of ids){
      const result=await read('/api/learning/preview/ws-'+id);
      const buf=Buffer.from(await result.arrayBuffer());
      assert.match(result.headers.get('content-type'),/^image\/webp/);
      const {data,info}=await sharp(buf).ensureAlpha().raw().toBuffer({resolveWithObject:true});
      const qr=jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data;
      assert.equal(qr,site+'/worksheets/'+id);
      output('preview',{id,qr,width:info.width,height:info.height,sha256:createHash('sha256').update(buf).digest('hex')});
    }
  });
  await task('mobile',async()=>{
    const p=await publicContext.newPage();p.setDefaultTimeout(15000);
    for(const width of [320,390,430,768,1440]){
      await p.setViewportSize({width,height:900});
      for(const path of ['/',byGrade,paths[1]]){
        await p.goto(site+path,{waitUntil:'domcontentloaded'});
        await p.evaluate(()=>document.fonts.ready);
        assert.ok(await p.evaluate(()=>document.documentElement.dir==='rtl'&&document.documentElement.scrollWidth<=innerWidth));
        if(path==='/')assert.deepEqual(await p.locator('.home-stats a strong').allInnerTexts(),['2,038','5,736','2,257','400','32']);
        if(path===byGrade)assert.equal(await p.locator('[data-worksheet]').count(),10);
        if(path===paths[1]){
          const frame=p.locator('.print-preview-desk');
          await frame.locator('img').first().scrollIntoViewIfNeeded();
          await frame.locator('img').first().evaluate(i=>i.decode());
          assert.match(await frame.locator('img').first().getAttribute('alt'), /KitaAlef/);
          await p.waitForTimeout(650);
          const zoom=p.locator('figure.print-preview').getByRole('link',{name:/הגדלה/});
          assert.ok((await zoom.boundingBox()).height>=44);
          await zoom.focus();await p.keyboard.press('Enter');
          await p.locator('dialog[open]').waitFor();await p.keyboard.press('Escape');
          assert.ok(await zoom.evaluate(el=>document.activeElement===el));
        }
      }
      output('width',width);
    }
  });
  await child.close();
  await task('standalone',async()=>{
    const profile=await chromium.launchPersistentContext('',{...options,viewport:null});
    try{
      await profile.route('**/*',r=>r.request().method()==='GET'&&r.request().url().startsWith(site+'/')?r.continue():r.abort());
      const page=profile.pages()[0];page.setDefaultTimeout(18000);
      await page.goto(site+'/');await page.waitForFunction(()=>navigator.serviceWorker.controller!==undefined);
      await Promise.race([page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true)),new Promise((_,fail)=>setTimeout(()=>fail(Error('service worker timeout')),15000))]);
      const cdp=await profile.newCDPSession(page);const manifestId=site+'/';
      await cdp.send('PWA.install',{manifestId});await cdp.send('PWA.changeAppUserSettings',{manifestId,displayMode:'standalone'});
      const opened=profile.waitForEvent('page',{timeout:18000});await cdp.send('PWA.launch',{manifestId});
      const app=await opened;app.setDefaultTimeout(15000);await app.goto(site+byGrade);
      assert.equal(await app.evaluate(()=>matchMedia('(display-mode: standalone)').matches),true);
      await app.locator('a[href="'+paths[1]+'"]').first().click();await app.waitForURL(site+paths[1]);
      await app.locator('.print-preview-desk img').first().scrollIntoViewIfNeeded();await app.locator('.print-preview-desk img').first().evaluate(i=>i.decode());
      await app.getByRole('button',{name:'שמירה באוסף',exact:true}).click();
      await app.locator('dialog[open]').waitFor();
    } finally { await profile.close(); }
  });
  assert.equal((await progress()).release,target);
  output('done',failures);
  assert.deepEqual(failures,[]);
}

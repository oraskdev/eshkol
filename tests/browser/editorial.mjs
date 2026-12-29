// Local integration fixture. Refuse any external app or database.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { chromium } from "playwright-core";
import { PrismaClient } from "@prisma/client";
const app = process.env.APP_URL,
  database = process.env.DATABASE_URL;
if (
  !app ||
  !database ||
  ![app, database].every((x) =>
    ["localhost", "127.0.0.1"].includes(new URL(x).hostname),
  ) ||
  !/test|preview/.test(new URL(database).pathname)
)
  throw new Error("Dedicated local app and database required.");
const db = new PrismaClient(),
  token = randomBytes(32).toString("hex"),
  key = createHash("sha256").update(token).digest("hex");
const name = "fixture-" + key.slice(0, 12),
  slug = "brief-" + key.slice(0, 24);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
let user;
try {
  await db.newsSource.create({
    data: {
      key: name,
      label: "מקור בדיקה מקומי",
      url: "https://example.org/feed",
      nextAt: new Date(),
      state: "READY",
    },
  });
  await db.newsRecord.create({
    data: {
      key,
      source: name,
      url: "https://example.org/fixture/" + key,
      title: "הפניה לסביבת הבדיקות",
      eventAt: new Date(),
      status: "REVIEW_REQUIRED",
      stages: [],
      evidence: [],
    },
  });
  user = await db.user.create({
    data: {
      role: "ADMIN",
      isSuperAdmin: true,
      displayName: "עורך בדיקה",
      email: name + "@example.invalid",
      sessions: {
        create: { tokenHash: key, expiresAt: new Date(Date.now() + 600000) },
      },
    },
  });
  const context = await browser.newContext();
  const anon = await context.request.get(app + "/news/" + slug);
  assert.equal(anon.status(), 404);
  await context.addCookies([
    {
      name: "eshkol_session",
      value: token,
      url: app,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
  const page = await context.newPage();
  await page.goto(app + "/admin/learning");
  const item = page
    .locator('a[href="https://example.org/fixture/' + key + '"]')
    .locator("xpath=ancestor::li[1]");
  await item.locator("summary").click();
  const form = item.locator("form");
  for (const [field, value] of Object.entries({
    title: "כתבת בדיקה מקומית על קריאת לוחות",
    intro: "סיכום מקורי לדוגמה עבור בדיקת סביבת הפיתוח של מערכת החדשות בלבד.",
    facts:
      "בטבלת הדוגמה נכללו שלושה מועדים. העורך השווה כל מועד לרשימת המקור ולרשימת ביקורת נוספת ותיעד כיצד קרא את השורה המתאימה לפני הכתיבה.",
    application:
      "בחרו שורה אחת מהטבלה והסבירו כיצד מוצאים את כותרת העמודה שמציגה את מועד הפעילות.",
    supporting: "https://example.net/check",
  }))
    await form.locator('[name="' + field + '"]').fill(value);
  await form.locator("[name=verified]").check();
  await form.getByRole("button", { name: "פרסום הכתבה" }).click();
  await item.waitFor({ state: "detached", timeout: 20000 });
  const response = await context.request.get(app + "/news/" + slug);
  assert.equal(response.status(), 200);
  const html = await response.text();
  assert(
    html.includes("כתבה שנערכה ונבדקה בידי עורך") &&
      html.includes("NewsArticle") &&
      html.includes("https://example.net/check"),
  );
  assert.equal(
    await db.auditLog.count({
      where: { target: key, action: "editorial.discovery.publish" },
    }),
    1,
  );
  // The matching cards come first, straight after their heading; class activities follow them.
  await page.goto(app + "/news?q=" + encodeURIComponent("קריאת לוחות"));
  assert.equal(await page.locator("#news-results bdi").textContent(),
    "(" + await page.locator(".news-archive .story-card").count() + ")");
  await page.goto(app + "/news");
  assert.equal(await page.evaluate(() => {
    const card = document.querySelector(".news-archive .story-card"), after = document.querySelector("#news-activities");
    return !!card && !!after && !!(card.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING);
  }), true);
  console.log(
    "Verified authorized editor publication from review, public evidence and actor audit; fixture removed.",
  );
} finally {
  await browser.close();
  await db.publication.deleteMany({ where: { slug } });
  await db.auditLog.deleteMany({ where: { target: key } });
  await db.newsRecord.deleteMany({ where: { key } });
  await db.newsSource.deleteMany({ where: { key: name } });
  if (user) await db.user.deleteMany({ where: { id: user.id } });
  await db.$disconnect();
}

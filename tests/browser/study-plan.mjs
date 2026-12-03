import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright-core";
const base = process.env.APP_URL,
  dbUrl = process.env.DATABASE_URL;
if (
  !base ||
  !dbUrl ||
  new URL(base).hostname !== "127.0.0.1" ||
  new URL(dbUrl).hostname !== "127.0.0.1" ||
  !/preview|test/.test(new URL(dbUrl).pathname)
)
  throw Error("Isolated app and database required");
const db = new PrismaClient(),
  mail = "plan-" + randomUUID() + "@example.invalid",
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
try {
  const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    }),
    req = ctx.request;
  const post = (path, data) =>
    req.post(base + "/api/learning/" + path, {
      headers: { Origin: base },
      data,
    });
  assert.equal(
    (
      await post("plan", { op: "add-profile", label: "sample", grade: "גן" })
    ).status(),
    401,
  );
  assert.equal(
    (
      await post("auth", {
        mode: "register",
        adult: true,
        email: mail,
        password: randomUUID(),
        action: "save",
      })
    ).status(),
    200,
  );
  assert.equal(
    (await post("action", { action: "save", slug: "median" })).status(),
    200,
  );
  await ctx.addCookies([
    { url: base, name: "kita_traffic_v1", value: "essential" },
  ]);
  const p = await ctx.newPage();
  await p.goto(base + "/dashboard");
  await p.getByText("פרופילים למשפחה", { exact: true }).click();
  await p.getByLabel("כינוי לפרופיל").fill("פרופיל הדגמה");
  await p.getByRole("button", { name: "הוספת פרופיל", exact: true }).click();
  await p.getByRole("button", { name: "הסרת הפרופיל פרופיל הדגמה" }).waitFor();
  await p
    .getByText("הוספת משאב לתיקייה או ללוח הלמידה", { exact: true })
    .click();
  await p.getByLabel("תיקייה", { exact: true }).fill("תרגול שבועי");
  await p
    .locator("select[name=profile]")
    .selectOption({ label: "פרופיל הדגמה" });
  await p.getByLabel("תאריך למידה (רשות)").fill("2026-12-08");
  await p.getByRole("button", { name: "הוספה לתוכנית", exact: true }).click();
  await p.getByLabel("הושלם", { exact: true }).check();
  await p.getByText("1 מתוך 1 משימות הושלמו", { exact: true }).waitFor();
  const data = await (await req.get(base + "/api/learning/account")).json();
  assert.equal(data.plan.data.entries[0].done, true);
  await p.reload();
  await p.getByText("1 מתוך 1 משימות הושלמו", { exact: true }).waitFor();
  await p.getByText("טיימר ללמידה מרוכזת", { exact: true }).click();
  await p.clock.install();
  await p.getByLabel("משך התרגול בדקות").fill("1");
  await p.getByRole("button", { name: "הפעלת הטיימר" }).click();
  await p.clock.fastForward(61000);
  await p.getByText("זמן התרגול הסתיים.", { exact: true }).waitFor();
  if (process.env.PLAN_SCREENSHOT) {
    await p.locator("#plan-heading").scrollIntoViewIfNeeded();
    await p.screenshot({ path: process.env.PLAN_SCREENSHOT });
  }
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
    false,
  );
  console.log(
    "Signed-in 390px planner passed: family alias, saved folder, due date, completion, reload, account export, countdown expiration. Anonymous plan mutation returned 401.",
  );
} finally {
  await browser.close();
  await db.learningAccount.deleteMany({ where: { email: mail } });
  await db.$disconnect();
}

import assert from "node:assert/strict";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright-core";
const base = process.env.APP_URL,
  dsn = process.env.DATABASE_URL;
if (
  !base ||
  !dsn ||
  ![base, dsn].every((x) => new URL(x).hostname === "127.0.0.1") ||
  !/preview|test/.test(new URL(dsn).pathname)
)
  throw Error("Isolated preview required");
const db = new PrismaClient(),
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
const emails = [],
  key = randomUUID().slice(0, 8),
  token = randomBytes(32).toString("hex");
let admin, slug, room;
try {
  if (!(await db.classRoom.count()))
    room = await db.classRoom.create({
      data: { slug: "group-preview-" + key },
    });
  async function account(verified) {
    const c = await browser.newContext({
        viewport: { width: 390, height: 844 },
      }),
      email = "group-" + randomUUID() + "@example.invalid";
    emails.push(email);
    const request = c.request,
      post = (path, data) =>
        request.post(base + "/api/learning/" + path, {
          headers: { Origin: base },
          data,
        });
    assert.equal(
      (
        await post("auth", {
          mode: "register",
          adult: true,
          email,
          password: randomUUID(),
          action: "account",
        })
      ).status(),
      200,
    );
    if (verified)
      await db.learningAccount.update({
        where: { email },
        data: { verifiedAt: new Date() },
      });
    return { c, email, post };
  }
  const owner = await account(true),
    student = await account(false);
  const p = await owner.c.newPage();
  await owner.c.addCookies([
    { url: base, name: "kita_traffic_v1", value: "essential" },
  ]);
  await p.goto(base + "/dashboard");
  await p.getByText("יצירת בוחן ובדיקת התוצאות", { exact: true }).click();
  await p.getByLabel("כותרת הבוחן").fill("בוחן הדגמה");
  await p.locator("input[name=topics][value=clock-midnight]").check();
  await p.getByRole("button", { name: "יצירת משימה", exact: true }).click();
  const code = await p.locator("#group-practice code").first().textContent();
  assert.match(code, /^[a-f0-9]{32}$/);
  const kid = await student.c.newPage();
  await student.c.addCookies([
    { url: base, name: "kita_traffic_v1", value: "essential" },
  ]);
  await kid.goto(base + "/dashboard");
  await kid.getByText("פתרון משימה באמצעות קוד", { exact: true }).click();
  await kid.getByLabel("קוד מהיוצר").fill(code);
  await kid.getByRole("button", { name: "פתיחת המשימה" }).click();
  await kid.getByLabel("10", { exact: true }).check();
  await kid.getByRole("button", { name: "הגשה לבדיקה" }).click();
  await kid.getByText("תוצאה: 1 מתוך 1", { exact: true }).waitFor();
  await p.reload();
  await p.getByText("יצירת בוחן ובדיקת התוצאות", { exact: true }).click();
  await p.getByText(/1 הגשות.*100%/).waitFor();
  const groupReq = p.getByRole("button", { name: "סגירת המשימה" });
  await groupReq.click();
  await p.getByText("המשימה סגורה.", { exact: true }).waitFor();
  const material = {
    permission: true,
    title: "פעילות בדיקה מבודדת " + key,
    credit: "צוות הדגמה",
    intro: "נבחר סדרת מדידות קצרה ונברר איך מסדרים אותה כדי לבדוק חציון.",
    method: "מסדרים חמישה ערכים בסדר עולה ומחפשים את המספר שבאמצע הסדרה.",
    example: "בסדרה שתיים, ארבע, שש, שמונה ועשר המספר האמצעי הוא שש.",
    check: "מבקשים להסביר מדוע שתי תצפיות נמצאות מכל צד של הערך המרכזי.",
    resource: "median",
  };
  assert.equal((await student.post("community", material)).status(), 403);
  assert.equal((await owner.post("community", material)).status(), 201);
  const ownerAccount = await db.learningAccount.findUniqueOrThrow({
    where: { email: owner.email },
  });
  const submitted = await db.learningContribution.findFirstOrThrow({
    where: { ownerId: ownerAccount.id },
  });
  slug = "community-" + submitted.id;
  assert.equal(
    (await student.c.request.get(base + "/magazine/" + slug)).status(),
    404,
  );
  assert.ok(
    [303, 307, 308].includes(
      (
        await owner.c.request.get(base + "/admin/learning/community", {
          maxRedirects: 0,
        })
      ).status(),
    ),
  );
  admin = await db.user.create({
    data: {
      email: "review-" + key + "@example.invalid",
      role: "ADMIN",
      isSuperAdmin: true,
      displayName: "צוות בדיקה",
      sessions: {
        create: {
          tokenHash: createHash("sha256").update(token).digest("hex"),
          expiresAt: new Date(Date.now() + 120000),
        },
      },
    },
  });
  const moderator = await browser.newContext();
  await moderator.addCookies([
    { url: base, name: "eshkol_session", value: token },
  ]);
  const page = await moderator.newPage();
  await page.goto(base + "/admin/learning/community");
  const article = page.locator("article").filter({ hasText: material.title });
  await article.locator("input[type=checkbox]").check();
  await article.getByRole("button", { name: "פרסום במגזין" }).click();
  await article.waitFor({ state: "hidden" });
  const pub = await student.c.request.get(base + "/magazine/" + slug);
  assert.equal(pub.status(), 200);
  assert.ok((await pub.text()).includes(material.credit));
  if (process.env.GROUP_SCREENSHOT) {
    await kid.locator("#group-practice").scrollIntoViewIfNeeded();
    await kid.screenshot({ path: process.env.GROUP_SCREENSHOT });
  }
  console.log(
    "Synthetic two-account browser: creator made and closed a quiz, participant scored 1/1, owner saw aggregate. Unverified submissions and non-admin moderation blocked. SSR draft 404, reviewed credited guide 200. Local fixture removed.",
  );
} finally {
  await browser.close();
  if (slug) {
    await db.editorialRevision.deleteMany({ where: { slug } });
    await db.publication.deleteMany({ where: { slug } });
  }
  if (admin) await db.user.delete({ where: { id: admin.id } });
  await db.learningAccount.deleteMany({ where: { email: { in: emails } } });
  if (room) await db.classRoom.delete({ where: { id: room.id } });
  await db.$disconnect();
}

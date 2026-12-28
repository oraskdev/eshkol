// A tutor joins from a phone in Russian, the super admin reviews the ad and imports a file of
// tutors who gave consent. Runs only against an isolated local preview database.
import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { chromium } from "playwright-core";

const base = process.env.APP_URL, dsn = process.env.DATABASE_URL, shots = process.env.SHOTS;
if (!base || !dsn || ![base, dsn].every((x) => new URL(x).hostname === "127.0.0.1") || !/preview|test/.test(new URL(dsn).pathname)) throw Error("Isolated preview required");
const db = new PrismaClient();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
// Letters only: the key is part of a tutor's name, and seven digits in a row are refused there as a phone number.
const letters = (id) => id.slice(0, 8).replace(/\d/g, (d) => "ghijklmnop"[d]);
const key = letters(randomUUID()), email = `tutor-${key}@example.invalid`, imported = `import-${key}@example.invalid`, parent = `parent-${key}@example.invalid`;
const mobile = "05" + String(Math.floor(Math.random() * 1e8)).padStart(8, "0");
const errors = [];
let admin, room;
const watch = (page) => page.on("pageerror", (e) => errors.push(e.message));
const shot = (page, name) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
const fits = async (page, name) => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + " scrolls sideways");
try {
  // Pages in every language: right direction, own canonical, no Hebrew left in the text around the form.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await phone.newPage();
  watch(page);
  for (const [prefix, dir] of [["", "rtl"], ["/ar", "rtl"], ["/en", "ltr"], ["/ru", "ltr"]]) {
    const res = await page.goto(base + prefix + "/tutors");
    assert.equal(res.status(), 200);
    assert.match(res.headers()["x-robots-tag"], /^index/);
    assert.equal(await page.locator("html").getAttribute("dir"), dir);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://kitaalef.com" + prefix + "/tutors");
    if (prefix) assert.doesNotMatch(await page.locator("article").innerText(), /[א-ת]/);
    const examples = page.locator('section[aria-labelledby="lesson-examples"]');
    assert.equal(await examples.locator("blockquote").count(), 2);
    const toggle = examples.locator("summary").last();
    await toggle.focus();
    await toggle.press("Enter");
    assert.ok(await examples.locator("blockquote").last().isVisible());
    await fits(page, prefix + "/tutors");
    await shot(page, "tutors" + prefix.replace("/", "-"));
    await page.goto(base + prefix + "/tutors/join");
    await page.locator("#tutor-form").waitFor();
    await fits(page, prefix + "/tutors/join");
    if (prefix) assert.doesNotMatch(await page.locator("article").innerText(), /[א-ת]/);
    await shot(page, "join" + prefix.replace("/", "-"));
  }

  // The invitation's channel follows the tutor into the form.
  await page.goto(base + "/ru/tutors?utm_source=fb-olim");
  await page.locator('a.market-button[href*="/tutors/join"]').click();
  await page.waitForURL(/tutors\/join\?utm_source=fb-olim/);
  assert.match((await page.request.get(page.url())).headers()["x-robots-tag"], /noindex/);
  const send = page.locator("#tutor-form button.market-button");
  await send.click();
  await page.getByRole("alert").filter({ hasText: "имя для показа" }).waitFor();
  await page.locator("details summary").filter({ hasText: "вставить" }).click();
  await page.locator("details textarea").fill("Репетитор по математике в Хайфе и онлайн, 1-3 классы, подготовка к школе. Восемь лет работаю с детьми, учу считать через игру. Цена 100-130 шекелей. Тел. 050-123-4567");
  await page.getByRole("button", { name: "Заполнить форму из объявления" }).click();
  await page.waitForFunction(() => document.querySelector("#tutor-city").value === "Хайфа");
  assert.equal(await page.locator("#tutor-priceMin").inputValue(), "100");
  assert.equal(await page.locator("#tutor-grades input:checked").count(), 3);
  assert.doesNotMatch(await page.locator("#tutor-description").inputValue(), /4567/);
  await page.locator("#tutor-name").fill("Анна");
  await send.click();
  await page.getByRole("alert").filter({ hasText: "три подтверждения" }).waitFor();
  for (const i of [0, 1, 2]) await page.locator("#tutor-consent input").nth(i).check();
  const description = await page.locator("#tutor-description").inputValue();
  await page.locator("#tutor-description").fill(description + " 050 123 45 67");
  await send.click();
  // Mistakes are shown before an account is asked for.
  await page.getByRole("alert").filter({ hasText: "телефоны" }).waitFor();
  await page.locator("#tutor-description").fill(description);
  await send.click();
  // Signed-out visitors open an account; the form survives a reload in between.
  await page.locator("#tutor-account").waitFor();
  await page.reload();
  await page.waitForFunction(() => document.querySelector("#tutor-name")?.value === "Анна");
  await page.locator("#tutor-form button.market-button").click();
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(randomUUID());
  await shot(page, "account-ru");
  await page.locator("form button.market-button").click();
  await page.getByRole("status").filter({ hasText: "Объявление получено" }).waitFor();
  await page.getByText("Ожидает подтверждения e-mail").waitFor();
  await fits(page, "after sending");
  await shot(page, "sent-ru");
  assert.equal(await page.evaluate(() => localStorage.getItem("kita_tutor_draft")), null);
  const saved = await db.tutorAd.findFirstOrThrow({ where: { owner: { email } } });
  assert.deepEqual([saved.status, saved.locale, saved.channel, saved.live, saved.draft.city], ["PENDING", "ru", "fb-olim", null, "חיפה"]);

  // Super admin: nothing to review until the address is confirmed.
  if (!(await db.classRoom.count())) room = await db.classRoom.create({ data: { slug: "tutors-preview-" + key } });
  const token = randomBytes(32).toString("base64url");
  admin = await db.user.create({
    data: { email: `admin-${key}@example.invalid`, displayName: "בדיקה", role: "ADMIN", isSuperAdmin: true, sessions: { create: { tokenHash: createHash("sha256").update(token).digest("hex"), expiresAt: new Date(Date.now() + 36e5) } } },
  });
  const desk = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await desk.addCookies([{ name: "eshkol_session", value: token, url: base }]);
  const board = await desk.newPage();
  watch(board);
  assert.equal((await board.goto(base + "/admin/growth/tutors")).status(), 200);
  await board.setViewportSize({ width: 320, height: 840 });
  await fits(board, "tutor totals and CSV picker");
  await board.setViewportSize({ width: 1280, height: 900 });
  const counts = board.locator(".growth-metric strong");
  const initial = (await counts.allTextContents()).map(n => Number(n.replaceAll(",", "")));
  assert.ok(initial[0] >= 1 && initial[1] < initial[0] && initial[3] >= initial[0]);
  assert.equal(await board.getByText("Анна").count(), 0);
  await db.learningAccount.update({ where: { email }, data: { verifiedAt: new Date() } });
  await board.reload();
  assert.equal((await counts.allTextContents())[1], (initial[1] + 1).toLocaleString("he-IL"));
  const card = board.locator("article").filter({ hasText: "Анна" });
  await card.getByRole("button", { name: "אישור", exact: true }).click();
  await board.getByText("כדי לאשר יש לסמן").waitFor();
  await card.getByRole("checkbox").check();
  await shot(board, "admin");
  await card.getByRole("button", { name: "אישור", exact: true }).click();
  await board.getByText("המודעה אושרה.").waitFor();
  await page.reload();
  await page.getByText("Одобрено").waitFor();

  // The lesson box: closed to visitors, a labelled preview without the name for the super admin.
  const lesson = base + "/learn/make-ten-bridge-addition";
  assert.equal((await page.goto(lesson)).status(), 200);
  assert.equal(await page.locator("#lesson-tutors").count(), 0);
  await board.goto(lesson);
  const box = board.locator("aside", { has: board.locator("#lesson-tutors") });
  assert.match(await box.innerText(), /תצוגה מקדימה[\s\S]*חיפה[\s\S]*100–130/);
  assert.doesNotMatch(await box.innerText(), /Анна/);
  await shot(board, "lesson-preview");
  await page.goto(base + "/ru/tutors/join");
  await page.getByText("Одобрено").waitFor();
  await board.goto(base + "/admin/growth/tutors", { waitUntil: "networkidle" });

  // Import, saved by Excel in the old Windows Hebrew encoding.
  const head = "שם לתצוגה,אימייל,תחומים,כיתות,עיר,איפה מלמדים,שפות הוראה,מחיר לשעה,תיאור,גיל 18 ומעלה,אישר פרסום,תאריך האישור,איך ניתן האישור";
  const row = (mail, ok) => `דנה ${key},${mail},הכנה לכיתה א,גן חובה,נתניה,בזום,עברית,120,"מלמדת קריאה, חשבון וכתיבה דרך משחק, עם ניסיון של שמונה שנים בגני ילדים.",כן,${ok},26/12/2026,וואטסאפ`;
  const bytes = Buffer.from([...[head, row(imported, "כן"), row("x-" + imported, "לא")].join("\r\n")].map((c) => (c >= "א" && c <= "ת" ? c.charCodeAt(0) - 0x5d0 + 0xe0 : c.charCodeAt(0))));
  await board.locator('input[type="file"]').setInputFiles({ name: "teachers.csv", mimeType: "text/csv", buffer: bytes });
  await board.getByText("אין אישור פרסום").waitFor();
  await board.getByRole("checkbox", { name: "קראתי את המודעות" }).check();
  await shot(board, "import");
  await board.getByRole("button", { name: "הוספת 1 מורים" }).click();
  await board.getByText("נוספו 1 מורים, מהם 1 מאושרים").waitFor();
  assert.equal(await db.tutorAd.count({ where: { contactEmail: { endsWith: imported } } }), 1);

  // The private link shows the details and deletes them.
  const link = randomBytes(32).toString("base64url");
  await db.tutorAd.update({ where: { contactEmail: imported }, data: { manageToken: createHash("sha256").update(link).digest("hex"), noticeAt: new Date() } });
  const visitor = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mine = await visitor.newPage();
  watch(mine);
  mine.on("dialog", (d) => d.accept());
  await mine.goto(base + "/tutors/manage#token=" + link);
  await mine.getByText("דנה " + key).waitFor();
  await shot(mine, "manage");
  await mine.getByRole("button", { name: "הסרת כל הפרטים שלי" }).click();
  await mine.getByText("הפרטים נמחקו").waitFor();
  assert.equal(await db.tutorAd.count({ where: { contactEmail: imported } }), 0);

  // The owner's own file: no approval column, a tutor with only a phone number and no grades.
  await board.goto(base + "/admin/growth/tutors", { waitUntil: "networkidle" });
  const own = "שם לתצוגה,אימייל,טלפון,תחומים,כיתות,עיר,איפה מלמדים,שפות הוראה,מחיר לשעה,תיאור,גיל 18 ומעלה (כן/לא)\r\n" + `יעל ${key},,${mobile},מורה לגיטרה,,חיפה,,,,"מלמדת גיטרה, צלצלו ${mobile}",`;
  await board.locator('input[type="file"]').setInputFiles({ name: "own.csv", mimeType: "text/csv", buffer: Buffer.from(own) });
  const add = board.getByRole("button", { name: "הוספת 1 מורים" });
  await add.waitFor();
  assert.ok(await add.isDisabled());
  await board.getByRole("checkbox", { name: "אישרו לי לפרסם" }).check();
  await board.getByRole("checkbox", { name: "קראתי את המודעות" }).check();
  await shot(board, "import-own");
  await add.click();
  await board.getByText("נוספו 1 מורים").waitFor();
  await board.context().route("https://wa.me/**", (r) => r.fulfill({ body: "whatsapp" }));
  await board.context().route("https://api.whatsapp.com/**", (r) => r.fulfill({ body: "whatsapp" }));
  const yael = board.locator("#phones li", { hasText: key });
  await yael.waitFor();
  const popup = board.waitForEvent("popup");
  await yael.getByRole("button", { name: "שליחה בוואטסאפ" }).click();
  const wa = await popup;
  await wa.waitForURL("https://wa.me/**");
  const notice = new URL(wa.url());
  assert.equal(notice.pathname, "/972" + mobile.slice(1));
  const own2 = notice.searchParams.get("text").match(/#token=([\w-]{43})/)[1];
  await wa.close();
  await shot(board, "phones");
  const { id: yaelId } = await db.tutorAd.findUniqueOrThrow({ where: { contactPhone: "+972" + mobile.slice(1) } });

  // Before the opening a parent finds no list and no tutor page; the super admin gets a preview.
  const { id: annaId } = await db.tutorAd.findFirstOrThrow({ where: { owner: { email } } });
  assert.equal((await mine.goto(base + "/tutors/" + annaId)).status(), 404);
  await mine.goto(base + "/tutors?preview=1");
  assert.equal(await mine.locator("#results").count(), 0);
  await board.goto(base + "/tutors?preview=1&subject=math&grade=2");
  assert.match(await board.locator("section", { has: board.locator("#results") }).innerText(), /חיפה/);
  assert.doesNotMatch(await board.locator("article").first().innerText(), /Анна/);
  await shot(board, "board-preview");
  await board.goto(base + "/admin/growth/tutors");
  assert.ok(await board.getByRole("button", { name: "פתיחת הלוח להורים" }).isDisabled());

  // Open board. The server remembers the answer for a minute, so the test waits for the change.
  await db.editorialSetting.upsert({ where: { key: "tutors-open" }, create: { key: "tutors-open", enabled: true }, update: { enabled: true } });
  for (let i = 0; i < 40 && (await mine.request.get(base + "/tutors/" + annaId)).status() !== 200; i++) await mine.waitForTimeout(2000);
  await mine.goto(base + "/tutors");
  await mine.locator('select[name="subject"]').selectOption("math");
  await mine.locator('input[name="city"]').fill("חיפה");
  await fits(mine, "board");
  await mine.locator("form[role=search] button").click();
  await mine.waitForURL(/subject=math/);
  assert.doesNotMatch(await mine.locator("article").first().innerText(), /Анна/);
  assert.equal(await mine.locator('link[rel="canonical"]').getAttribute("href"), "https://kitaalef.com/tutors");
  await shot(mine, "board");
  await mine.getByRole("link", { name: /לפרטים ולפנייה/ }).first().click();
  await mine.waitForURL("**/tutors/" + annaId);
  assert.doesNotMatch(await mine.locator("article").innerText(), /Анна/);
  await mine.locator('input[name="email"]').fill(parent);
  await mine.locator('input[name="password"]').fill(randomUUID());
  await mine.getByRole("button", { name: "פתיחת חשבון" }).click();
  await mine.getByRole("alert").filter({ hasText: "בגיר" }).waitFor();
  await mine.getByLabel("מלאו לי 18.").check();
  await mine.getByRole("button", { name: "פתיחת חשבון" }).click();
  await mine.getByText("אשרו את כתובת האימייל:").waitFor();
  await db.learningAccount.update({ where: { email: parent }, data: { verifiedAt: new Date() } });
  await mine.getByRole("button", { name: /אישרתי את הכתובת/ }).click();
  await mine.locator('textarea[name="message"]').waitFor();
  assert.match(await mine.locator("article").innerText(), /Анна/);
  await mine.getByRole("button", { name: "שליחת ההודעה" }).click();
  await mine.getByRole("alert").filter({ hasText: "20 עד 1,000" }).waitFor();
  await mine.locator('textarea[name="message"]').fill("שלום, הבת שלי בכיתה ב׳ וצריכה עזרה בחיבור ובחיסור.");
  await mine.getByRole("checkbox", { name: /אני מאשר/ }).check();
  await fits(mine, "contact");
  await shot(mine, "contact");
  await mine.getByRole("button", { name: "שליחת ההודעה" }).click();
  // No mail provider in the preview: the parent is told so and nothing is kept.
  await mine.getByRole("alert").filter({ hasText: "לא נשלחה" }).waitFor();
  assert.equal(await db.tutorContact.count({ where: { account: { email: parent } } }), 0);
  await mine.locator("summary").filter({ hasText: "דיווח" }).click();
  await mine.getByRole("button", { name: "שליחת הדיווח" }).click();
  await mine.getByText("הדיווח התקבל").waitFor();

  // A tutor with only a phone number: what is missing is said, and the number appears after a click.
  await mine.goto(base + "/tutors/" + yaelId);
  assert.match(await mine.locator("article").innerText(), /לא צוין: כיתות, איפה מלמדים, שפות הוראה/);
  assert.ok(!(await mine.content()).includes(mobile.slice(3)));
  await mine.getByRole("button", { name: "הצגת הטלפון" }).click();
  await mine.locator('a[href="tel:+972' + mobile.slice(1) + '"]').waitFor();
  await fits(mine, "phone");
  await shot(mine, "phone");
  // The private link: view, then move the ad to an account, which deletes the number.
  await mine.goto(base + "/tutors/manage#token=" + own2);
  await mine.getByText("יעל " + key).waitFor();
  await shot(mine, "manage-phone");
  await mine.getByRole("button", { name: "העברת המודעה לחשבון שלי" }).click();
  await mine.waitForURL("**/tutors/join");
  assert.equal(await db.tutorAd.count({ where: { id: yaelId, contactPhone: null, owner: { email: parent } } }), 1);
  await board.goto(base + "/admin/growth/tutors");
  await board.getByRole("button", { name: "המודעה תקינה, להשאיר" }).click();
  await board.getByText("הדיווחים נמחקו").waitFor();
  await shot(board, "admin-board");
  await board.getByRole("button", { name: "סגירת הלוח להורים" }).click();
  await board.getByText("הלוח נסגר להורים.").waitFor();
  assert.equal((await mine.goto(base + "/tutors/" + annaId)).status(), 404);

  // The tutor edits, then removes the ad.
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Изменить" }).click();
  await page.locator("#tutor-priceMin").fill("110");
  for (const i of [0, 1, 2]) await page.locator("#tutor-consent input").nth(i).check();
  await page.locator("#tutor-form button.market-button").click();
  await page.getByText("Предыдущая версия по-прежнему одобрена").waitFor();
  await page.getByRole("button", { name: "Удалить" }).click();
  await page.waitForFunction(() => !document.querySelector("#my-ads"));
  assert.equal(await db.tutorAd.count({ where: { owner: { email } } }), 0);
  assert.deepEqual(errors, []);
  console.log("tutors: ok");
} finally {
  await browser.close();
  await db.editorialSetting.deleteMany({ where: { key: "tutors-open" } });
  await db.learningAccount.deleteMany({ where: { email: { in: [email, parent] } } });
  await db.tutorAd.deleteMany({ where: { OR: [{ contactEmail: { endsWith: imported } }, { contactPhone: "+972" + mobile.slice(1) }] } });
  if (admin) await db.user.delete({ where: { id: admin.id } });
  if (room) await db.classRoom.delete({ where: { id: room.id } });
  await db.$disconnect();
}

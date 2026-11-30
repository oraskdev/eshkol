"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import type { StoryType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { storage } from "@/lib/storage";
import { validateUpload, UPLOAD_ERROR_HE } from "@/lib/upload";
import { hashPassword, verifyPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { parseDateInput } from "@/lib/dates";
import { addChildren, addSampleContent, parseRoster, PLACEHOLDER_CHILDREN, syncCatalog, uniqueCode } from "@/lib/seed-content";
import { REQUIRED_CONSENTS, CONSENT_VERSION, resetChildDevice } from "@/lib/services/onboarding";
import { executeDeletion } from "@/lib/services/privacy";
import { deleteChildImages } from "@/lib/services/photos";
import { getOrCreatePet } from "@/lib/services/pets";
import { audit } from "@/lib/services/activity";
import { aiEnabled } from "@/lib/ai/client";
import { generateColoringPrompt, generateGreeting, generateQuiz, generateStory } from "@/lib/ai/generators";
import { sanitizeChildText } from "@/lib/ai/safety";
import { STORY_THEMES } from "@/lib/story-themes";
import { getGame } from "@/lib/games/registry";
import { capSettingKey, TEACHER_CAPS } from "@/lib/teacher-permissions";
import type { FormState } from "@/components/ui/forms";

const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").replace(/[<>]/g, "").trim().slice(0, max);

async function ctx() {
  const auth = await requireZone("admin");
  const room = await getClassRoom();
  return { auth, room };
}
const refresh = () => revalidatePath("/", "layout");

// ── Students ────────────────────────────────────────────────────────────
export async function addChildAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const firstName = text(form, "firstName", 40);
  if (!firstName) return { error: "צריך שם פרטי." };
  await addChildren(prisma, room.id, [{ firstName, lastName: text(form, "lastName", 40) }]);
  await audit(auth.userId, "CHILD_ADDED", firstName);
  refresh();
  return { ok: `${firstName} נוסף/ה לרשימה עם קוד הזמנה ✅` };
}

export async function bulkImportAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const rows = parseRoster(String(form.get("roster") ?? "")).slice(0, 60);
  if (rows.length === 0) return { error: "לא נמצאו שמות. כל ילד/ה בשורה נפרדת." };
  const created = await addChildren(prisma, room.id, rows);
  await audit(auth.userId, "ROSTER_IMPORTED", room.id, { count: created.length });
  refresh();
  return { ok: `נוספו ${created.length} תלמידים, לכל אחד קוד הזמנה אישי ✅` };
}

export async function updateChildAction(form: FormData) {
  const { auth, room } = await ctx();
  const id = String(form.get("id"));
  const firstName = text(form, "firstName", 40);
  if (!firstName) return;
  await prisma.childProfile.updateMany({
    where: { id, classRoomId: room.id },
    data: { firstName, lastName: text(form, "lastName", 40) || null, birthday: parseDateInput(String(form.get("birthday") ?? "")), isPlaceholder: false },
  });
  await audit(auth.userId, "CHILD_UPDATED", id);
  refresh();
}

export async function setHeroAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id } });
  if (!child) return;
  await prisma.classRoom.update({ where: { id: room.id }, data: { heroChildId: child.id } });
  await audit(auth.userId, "HERO_CHANGED", child.id);
  refresh();
}

/** The admin is also a parent: attach a child to the admin's own account. */
export async function linkToMeAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id, parentId: null } });
  if (!child) return;
  const profile = await prisma.parentProfile.upsert({ where: { userId: auth.userId }, update: {}, create: { userId: auth.userId } });
  await prisma.$transaction([
    prisma.childProfile.update({ where: { id: child.id }, data: { parentId: profile.id, onboardingStep: 5, sharedDisplay: true } }),
    prisma.inviteCode.updateMany({ where: { childId: child.id }, data: { status: "USED", usedAt: new Date(), usedByUserId: auth.userId } }),
    ...[...REQUIRED_CONSENTS.map((c) => c.type), "SHARED_DISPLAY" as const].map((type) =>
      prisma.consentRecord.create({ data: { childId: child.id, parentUserId: auth.userId, type, granted: true, version: CONSENT_VERSION } }),
    ),
  ]);
  await getOrCreatePet(child.id);
  await audit(auth.userId, "CHILD_LINKED_TO_ADMIN", child.id);
  refresh();
}

export async function toggleGalleryChildAction(form: FormData) {
  const { room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id } });
  // Only children with parental shared-display consent can ever be shown.
  if (!child || !child.sharedDisplay) return;
  await prisma.childProfile.update({ where: { id: child.id }, data: { showInGallery: !child.showInGallery } });
  refresh();
}

export async function removeChildAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id }, include: { parent: { include: { children: true, user: { select: { role: true, isSuperAdmin: true } } } } } });
  if (!child) return;
  await deleteChildImages(child.id);
  await prisma.childProfile.delete({ where: { id: child.id } });
  // Never delete a staff account (admin / super admin / teacher) that happens to be this child's parent.
  if (child.parent && child.parent.children.length <= 1 && child.parent.user.role === "PARENT" && !child.parent.user.isSuperAdmin && child.parent.userId !== auth.userId) {
    await prisma.user.delete({ where: { id: child.parent.userId } });
  }
  await audit(auth.userId, "CHILD_REMOVED", child.id);
  refresh();
}

// ── Invites ─────────────────────────────────────────────────────────────
export async function regenerateInviteAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("childId")), classRoomId: room.id, parentId: null } });
  if (!child) return;
  const code = await uniqueCode(prisma);
  await prisma.inviteCode.upsert({
    where: { childId: child.id },
    update: { code, status: "ACTIVE", failedAttempts: 0, usedAt: null, usedByUserId: null },
    create: { childId: child.id, code },
  });
  await audit(auth.userId, "INVITE_REGENERATED", child.id);
  refresh();
}

export async function resetChildDeviceAdminAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("childId")), classRoomId: room.id } });
  if (!child) return;
  await resetChildDevice(child.id);
  await audit(auth.userId, "CHILD_DEVICE_RESET", child.id);
  refresh();
}

export async function revokeInviteAction(form: FormData) {
  const { auth, room } = await ctx();
  await prisma.inviteCode.updateMany({ where: { id: String(form.get("id")), status: "ACTIVE", child: { classRoomId: room.id } }, data: { status: "REVOKED" } });
  await audit(auth.userId, "INVITE_REVOKED", String(form.get("id")));
  refresh();
}

// ── Teachers / users ────────────────────────────────────────────────────
export async function createTeacherAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const name = text(form, "name", 60);
  const email = text(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "צריך שם ואימייל תקין." };
  if (password.length < MIN_PASSWORD_LENGTH) return { error: "סיסמה של 8 תווים לפחות." };
  if (await prisma.user.findUnique({ where: { email } })) return { error: "האימייל כבר קיים במערכת." };
  await prisma.user.create({
    data: { email, displayName: name, role: "TEACHER", passwordHash: await hashPassword(password), teacherProfile: { create: { classRoomId: room.id, displayName: name } } },
  });
  await audit(auth.userId, "TEACHER_CREATED", email);
  refresh();
  return { ok: `חשבון מורה נוצר עבור ${name} ✅` };
}

export async function updateTeacherAction(form: FormData) {
  const { auth, room } = await ctx();
  const name = text(form, "displayName", 60);
  if (!name) return;
  const res = await prisma.teacherProfile.updateMany({ where: { id: String(form.get("id")), classRoomId: room.id }, data: { displayName: name, title: text(form, "title", 20) || "המחנכת" } });
  if (res.count) {
    const t = await prisma.teacherProfile.findUnique({ where: { id: String(form.get("id")) } });
    if (t) await prisma.user.update({ where: { id: t.userId }, data: { displayName: name } });
  }
  await audit(auth.userId, "TEACHER_UPDATED", String(form.get("id")));
  refresh();
}

// ── Roles (super admin only) ────────────────────────────────────────────
async function superCtx() {
  const c = await ctx();
  return c.auth.isSuperAdmin ? c : null;
}

/** Grant or revoke the ADMIN / TEACHER role. Only a super admin may do this. */
export async function setUserRoleAction(_: FormState, form: FormData): Promise<FormState> {
  const c = await superCtx();
  if (!c) return { error: "רק מנהל ראשי יכול לשנות הרשאות." };
  const role = String(form.get("role"));
  if (role !== "ADMIN" && role !== "TEACHER" && role !== "PARENT") return { error: "תפקיד לא מוכר." };
  const user = await prisma.user.findUnique({ where: { id: String(form.get("userId")) }, include: { teacherProfile: true, parentProfile: true } });
  if (!user) return { error: "המשתמש לא נמצא." };
  if (user.id === c.auth.userId) return { error: "אי אפשר לשנות את התפקיד של עצמך." };
  if (user.isSuperAdmin) return { error: "אי אפשר לשנות תפקיד של מנהל ראשי אחר." };
  if (user.role === role) return { ok: "אין שינוי." };
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { role } });
    if (role === "TEACHER" && !user.teacherProfile) await tx.teacherProfile.create({ data: { userId: user.id, classRoomId: c.room.id, displayName: user.displayName } });
    if (role === "PARENT" && !user.parentProfile) await tx.parentProfile.create({ data: { userId: user.id } });
    // New permissions take effect on a fresh sign-in.
    await tx.session.deleteMany({ where: { userId: user.id } });
  });
  await audit(c.auth.userId, "ROLE_CHANGED", user.id, { from: user.role, to: role });
  refresh();
  return { ok: `${user.displayName} הוא/היא עכשיו ${{ ADMIN: "מנהל/ת", TEACHER: "מורה", PARENT: "הורה" }[role]} ✅` };
}

/** Create a brand-new admin account. Only a super admin may do this. */
export async function createAdminAction(_: FormState, form: FormData): Promise<FormState> {
  const c = await superCtx();
  if (!c) return { error: "רק מנהל ראשי יכול ליצור מנהלים." };
  const name = text(form, "name", 60);
  const email = text(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "צריך שם ואימייל תקין." };
  if (password.length < MIN_PASSWORD_LENGTH) return { error: "סיסמה של 8 תווים לפחות." };
  if (await prisma.user.findUnique({ where: { email } })) return { error: "האימייל כבר קיים — שנו את התפקיד שלו ברשימה למטה." };
  await prisma.user.create({ data: { email, displayName: name, role: "ADMIN", passwordHash: await hashPassword(password) } });
  await audit(c.auth.userId, "ADMIN_CREATED", email);
  refresh();
  return { ok: `חשבון מנהל נוצר עבור ${name} ✅` };
}

export async function resetUserPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth } = await ctx();
  const password = String(form.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH) return { error: "סיסמה של 8 תווים לפחות." };
  const user = await prisma.user.findUnique({ where: { id: String(form.get("userId")) } });
  if (!user) return { error: "המשתמש לא נמצא." };
  // Admin accounts can only be reset by a super admin (or by themselves).
  if (user.role === "ADMIN" && user.id !== auth.userId && !auth.isSuperAdmin) return { error: "רק מנהל ראשי יכול לאפס סיסמה של מנהל אחר." };
  if (user.isSuperAdmin && user.id !== auth.userId) return { error: "אי אפשר לאפס סיסמה של מנהל ראשי אחר." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } });
  await prisma.session.deleteMany({ where: { userId: user.id, id: { not: auth.sessionId }, childDevice: false } });
  await audit(auth.userId, "PASSWORD_RESET", user.id);
  return { ok: "הסיסמה אופסה ✅ (המשתמש נותק מכל המכשירים)" };
}

export async function toggleUserDisabledAction(form: FormData) {
  const { auth } = await ctx();
  const user = await prisma.user.findUnique({ where: { id: String(form.get("userId")) } });
  if (!user || user.id === auth.userId || user.isSuperAdmin) return;
  if (user.role === "ADMIN" && !auth.isSuperAdmin) return;
  await prisma.user.update({ where: { id: user.id }, data: { disabled: !user.disabled } });
  if (!user.disabled) await prisma.session.deleteMany({ where: { userId: user.id } });
  await audit(auth.userId, user.disabled ? "USER_ENABLED" : "USER_DISABLED", user.id);
  refresh();
}

export async function changeOwnPasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth } = await ctx();
  const next = String(form.get("next") ?? "");
  if (next.length < MIN_PASSWORD_LENGTH) return { error: "סיסמה של 8 תווים לפחות." };
  const user = await prisma.user.findUniqueOrThrow({ where: { id: auth.userId } });
  if (user.passwordHash && !(await verifyPassword(String(form.get("current") ?? ""), user.passwordHash))) return { error: "הסיסמה הנוכחית לא נכונה." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  await prisma.session.deleteMany({ where: { userId: user.id, id: { not: auth.sessionId }, childDevice: false } });
  return { ok: "הסיסמה הוחלפה ✅" };
}

export async function changeOwnEmailAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth } = await ctx();
  const email = text(form, "email", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "כתובת האימייל לא תקינה." };
  const taken = await prisma.user.findUnique({ where: { email } });
  if (taken && taken.id !== auth.userId) return { error: "האימייל כבר בשימוש." };
  // A new address must be linked to Google again on the next Google sign-in.
  await prisma.user.update({ where: { id: auth.userId }, data: { email, googleSub: null, displayName: text(form, "displayName", 60) || auth.displayName } });
  await audit(auth.userId, "ADMIN_EMAIL_CHANGED");
  refresh();
  return { ok: "הפרטים עודכנו ✅ מהכניסה הבאה משתמשים באימייל החדש (אפשר גם עם Google)." };
}

// ── Content ─────────────────────────────────────────────────────────────
export async function saveStoryAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const title = text(form, "title", 80);
  const content = String(form.get("content") ?? "").replace(/[<>]/g, "").trim().slice(0, 6000);
  if (!title || !content) return { error: "צריך כותרת ותוכן." };
  const check = sanitizeChildText(`${title}\n${content}`, 7000);
  if (!check.ok && form.get("force") !== "on") return { error: `בדיקת התאמה לילדים: ${check.reasons.join("; ")}. אם הכול תקין, סמנו ״לפרסם בכל זאת״.` };
  const type = (["STORY", "TEACHER_MESSAGE", "AI_STORY", "CELEBRATION", "BEDTIME"].includes(String(form.get("type"))) ? form.get("type") : "STORY") as StoryType;
  const videoUrl = text(form, "videoUrl", 500);
  if (videoUrl && !/^https:\/\//.test(videoUrl)) return { error: "קישור הווידאו חייב להתחיל ב־https://" };
  const publish = form.get("publish") === "on";
  const coverTheme = String(form.get("coverTheme") ?? "class");
  const data = {
    title, content, type, summary: text(form, "summary", 200) || content.slice(0, 90),
    coverEmoji: text(form, "coverEmoji", 8) || "📖", coverTheme: coverTheme in STORY_THEMES ? coverTheme : "class",
    videoUrl: videoUrl || null, status: publish ? ("PUBLISHED" as const) : ("DRAFT" as const),
  };
  const id = String(form.get("id") ?? "");
  if (id) {
    const existing = await prisma.story.findFirst({ where: { id, classRoomId: room.id } });
    if (!existing) return { error: "הסיפור לא נמצא." };
    await prisma.story.update({ where: { id }, data: { ...data, publishedAt: publish ? existing.publishedAt ?? new Date() : null } });
  } else {
    await prisma.story.create({ data: { ...data, classRoomId: room.id, createdById: auth.userId, publishedAt: publish ? new Date() : null } });
  }
  await audit(auth.userId, id ? "STORY_UPDATED" : "STORY_CREATED", id || title);
  refresh();
  return { ok: publish ? "הסיפור פורסם ✅" : "נשמר כטיוטה ✅" };
}

export async function toggleStoryAction(form: FormData) {
  const { room } = await ctx();
  const s = await prisma.story.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id } });
  if (!s) return;
  const publish = s.status !== "PUBLISHED";
  await prisma.story.update({ where: { id: s.id }, data: { status: publish ? "PUBLISHED" : "DRAFT", publishedAt: publish ? new Date() : null } });
  refresh();
}

export async function deleteStoryAction(form: FormData) {
  const { auth, room } = await ctx();
  await prisma.story.deleteMany({ where: { id: String(form.get("id")), classRoomId: room.id } });
  await audit(auth.userId, "STORY_DELETED", String(form.get("id")));
  refresh();
}

export async function toggleGameAction(form: FormData) {
  const { auth } = await ctx();
  const slug = String(form.get("slug"));
  if (!getGame(slug)) return;
  const g = await prisma.game.findUnique({ where: { slug } });
  if (!g) return;
  await prisma.game.update({ where: { slug }, data: { isEnabled: !g.isEnabled } });
  await audit(auth.userId, g.isEnabled ? "GAME_DISABLED" : "GAME_ENABLED", slug);
  refresh();
}

export async function toggleGeneratedAction(form: FormData) {
  const { room } = await ctx();
  const g = await prisma.generatedContent.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id } });
  if (!g) return;
  await prisma.generatedContent.update({ where: { id: g.id }, data: { status: g.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED" } });
  refresh();
}

export async function deleteGeneratedAction(form: FormData) {
  const { room } = await ctx();
  await prisma.generatedContent.deleteMany({ where: { id: String(form.get("id")), classRoomId: room.id } });
  refresh();
}

// ── AI tools (results are always saved as drafts for review) ────────────
export async function aiGenerateAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  if (!aiEnabled()) return { error: "AI אינו מוגדר (חסר OPENAI_API_KEY)." };
  const kind = String(form.get("kind"));
  const c = { classRoomId: room.id, userId: auth.userId };
  const teacherName = room.teachers[0]?.displayName ?? "המורה";
  const childId = String(form.get("childId") ?? "");
  const child = childId ? await prisma.childProfile.findFirst({ where: { id: childId, classRoomId: room.id } }) : null;
  const theme = text(form, "theme", 120);
  if (!theme && kind !== "greeting") return { error: "כתבו נושא." };

  if (kind === "story") {
    const res = await generateStory(c, { childName: child?.firstName, heroName: room.heroChild?.firstName, teacherName, className: room.className, theme });
    if (!res.ok) return { error: res.error };
    await prisma.story.create({
      data: { classRoomId: room.id, title: res.title, summary: res.summary || res.body.slice(0, 90), content: res.body, type: "AI_STORY", coverEmoji: "✨", coverTheme: "space", status: "DRAFT", aiGenerated: true, forChildId: child?.id ?? null, createdById: auth.userId },
    });
    refresh();
    return { ok: `הסיפור ״${res.title}״ נשמר כטיוטה. עברו עליו ב״תוכן ומשחקים״ לפני פרסום.` };
  }
  let res;
  if (kind === "greeting") {
    if (!child) return { error: "בחרו ילד/ה לברכה." };
    res = await generateGreeting(c, { childName: child.firstName, occasion: theme || "יום הולדת", teacherName });
  } else if (kind === "quiz") res = await generateQuiz(c, { topic: theme });
  else if (kind === "coloring") res = await generateColoringPrompt(c, { theme });
  else return { error: "סוג לא מוכר." };
  if (!res.ok) return { error: res.error };
  await prisma.generatedContent.create({ data: { classRoomId: room.id, kind, title: res.title, body: res.body } });
  refresh();
  return { ok: `״${res.title}״ נשמר כטיוטה למטה ✅` };
}

// ── Branding & settings ─────────────────────────────────────────────────
export async function saveBrandingAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const appNameHe = text(form, "appNameHe", 40);
  if (!appNameHe) return { error: "צריך שם לאפליקציה." };
  const shirtColor = String(form.get("shirtColor") ?? "");
  await prisma.classRoom.update({
    where: { id: room.id },
    data: {
      appNameHe, appNameEn: text(form, "appNameEn", 40) || "ESHKOL A1", slogan: text(form, "slogan", 120),
      className: text(form, "className", 12) || "א׳1", schoolName: text(form, "schoolName", 60), city: text(form, "city", 40), schoolYear: text(form, "schoolYear", 20),
      shirtLine1: text(form, "shirtLine1", 14), shirtLine2: text(form, "shirtLine2", 14),
      shirtColor: /^#[0-9a-fA-F]{6}$/.test(shirtColor) ? shirtColor : room.shirtColor,
      galleryEnabled: form.get("galleryEnabled") === "on",
    },
  });
  await audit(auth.userId, "BRANDING_UPDATED", room.id);
  refresh();
  return { ok: "המיתוג נשמר ✅" };
}

export async function saveHeroAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const heroId = String(form.get("heroChildId") ?? "");
  const hero = heroId ? await prisma.childProfile.findFirst({ where: { id: heroId, classRoomId: room.id } }) : null;
  let heroImageKey = room.heroImageKey;
  if (form.get("removeImage") === "on" && heroImageKey) {
    await storage.remove(heroImageKey);
    heroImageKey = null;
  }
  const file = form.get("heroImage");
  if (file instanceof File && file.size > 0) {
    const buf = Buffer.from(await file.arrayBuffer());
    const check = validateUpload(buf);
    if (!check.ok) return { error: UPLOAD_ERROR_HE[check.error] };
    try {
      const out = await sharp(buf).rotate().resize(640, 640, { fit: "cover", position: "attention" }).webp({ quality: 88 }).toBuffer();
      const key = `branding/hero-${randomUUID()}.webp`;
      await storage.put(key, out);
      if (heroImageKey) await storage.remove(heroImageKey);
      heroImageKey = key;
    } catch {
      return { error: UPLOAD_ERROR_HE.corrupt };
    }
  }
  await prisma.classRoom.update({
    where: { id: room.id },
    data: { heroChildId: hero?.id ?? null, heroTitle: text(form, "heroTitle", 30) || "גיבור הכיתה", heroGreeting: text(form, "heroGreeting", 140) || room.heroGreeting, heroImageKey },
  });
  await audit(auth.userId, "HERO_UPDATED", hero?.id ?? "none");
  refresh();
  return { ok: "גיבור הכיתה עודכן ✅" };
}

/** What the teacher may change. Only the super admin owns these switches. */
export async function saveTeacherCapsAction(_: FormState, form: FormData): Promise<FormState> {
  const c = await superCtx();
  if (!c) return { error: "רק מנהל ראשי יכול לשנות את הרשאות המורה." };
  for (const cap of TEACHER_CAPS) {
    const value = form.get(cap.key) === "on" ? "on" : "off";
    await prisma.appSetting.upsert({ where: { classRoomId_key: { classRoomId: c.room.id, key: capSettingKey(cap.key) } }, update: { value }, create: { classRoomId: c.room.id, key: capSettingKey(cap.key), value } });
  }
  await audit(c.auth.userId, "TEACHER_PERMISSIONS_CHANGED", c.room.id);
  refresh();
  return { ok: "הרשאות המורה עודכנו ✅" };
}

/** Intro / explainer video shown on the tour screen (and, only if switched on, on the public page). */
export async function saveIntroAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  let { introVideoKey, introPosterKey } = room;
  if (form.get("remove") === "on") {
    if (introVideoKey) await storage.remove(introVideoKey);
    if (introPosterKey) await storage.remove(introPosterKey);
    introVideoKey = null;
    introPosterKey = null;
  }
  const video = form.get("video");
  if (video instanceof File && video.size > 0) {
    if (video.size > 25 * 1024 * 1024) return { error: "הסרטון גדול מדי (עד 25MB)." };
    const buf = Buffer.from(await video.arrayBuffer());
    // MP4 files carry "ftyp" at byte 4.
    if (buf.subarray(4, 8).toString("latin1") !== "ftyp") return { error: "אפשר להעלות רק קובץ וידאו מסוג MP4." };
    const key = `branding/intro-${randomUUID()}.mp4`;
    await storage.put(key, buf);
    if (introVideoKey) await storage.remove(introVideoKey);
    introVideoKey = key;
  }
  const poster = form.get("poster");
  if (poster instanceof File && poster.size > 0) {
    const buf = Buffer.from(await poster.arrayBuffer());
    const check = validateUpload(buf);
    if (!check.ok) return { error: UPLOAD_ERROR_HE[check.error] };
    try {
      const out = await sharp(buf).rotate().resize(720, 1280, { fit: "cover" }).webp({ quality: 84 }).toBuffer();
      const key = `branding/intro-poster-${randomUUID()}.webp`;
      await storage.put(key, out);
      if (introPosterKey) await storage.remove(introPosterKey);
      introPosterKey = key;
    } catch {
      return { error: UPLOAD_ERROR_HE.corrupt };
    }
  }
  const introPublic = form.get("introPublic") === "on" && !!introVideoKey;
  await prisma.classRoom.update({ where: { id: room.id }, data: { introVideoKey, introPosterKey, introPublic } });
  await audit(auth.userId, "INTRO_VIDEO_UPDATED", room.id, { public: introPublic, hasVideo: !!introVideoKey });
  refresh();
  return { ok: introVideoKey ? (introPublic ? "נשמר ✅ הסרטון מוצג גם בדף הבית הציבורי." : "נשמר ✅ הסרטון מוצג למשתמשים מחוברים בלבד.") : "הסרטון הוסר." };
}

export async function toggleThemeAction(form: FormData) {
  const { room } = await ctx();
  const t = await prisma.themeSetting.findFirst({ where: { id: String(form.get("id")), classRoomId: room.id } });
  if (!t) return;
  // One seasonal theme at a time.
  await prisma.$transaction([
    prisma.themeSetting.updateMany({ where: { classRoomId: room.id }, data: { isActive: false } }),
    prisma.themeSetting.update({ where: { id: t.id }, data: { isActive: !t.isActive } }),
  ]);
  refresh();
}

// ── Privacy ─────────────────────────────────────────────────────────────
export async function handleDeletionAction(form: FormData) {
  const { auth, room } = await ctx();
  const req = await prisma.deletionRequest.findFirst({ where: { id: String(form.get("id")), status: "PENDING" }, include: { child: true } });
  if (!req) return;
  if (form.get("decision") === "reject") {
    await prisma.deletionRequest.update({ where: { id: req.id }, data: { status: "REJECTED", handledById: auth.userId, handledAt: new Date() } });
    await audit(auth.userId, "DELETION_REJECTED", req.id);
  } else if (req.child && req.child.classRoomId === room.id) {
    await executeDeletion(req.child.id, req.scope, auth.userId);
    await prisma.deletionRequest.update({ where: { id: req.id }, data: { status: "COMPLETED", handledById: auth.userId, handledAt: new Date() } });
  }
  refresh();
}

export async function adminDeleteDataAction(form: FormData) {
  const { auth, room } = await ctx();
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("childId")), classRoomId: room.id } });
  if (!child) return;
  await executeDeletion(child.id, form.get("scope") === "FULL" ? "FULL" : "PHOTO_ONLY", auth.userId);
  refresh();
}

// ── Demo / seed tools ───────────────────────────────────────────────────
export async function demoAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room } = await ctx();
  const op = String(form.get("op"));
  await audit(auth.userId, "DEMO_TOOL", op);
  if (op === "children") {
    const made = await addChildren(prisma, room.id, PLACEHOLDER_CHILDREN.map((firstName) => ({ firstName })), true);
    refresh();
    return { ok: `נוספו ${made.length} ילדי דוגמה.` };
  }
  if (op === "content") {
    await addSampleContent(prisma, room.id, { teacher: room.teachers[0]?.displayName ?? "המורה", hero: room.heroChild?.firstName ?? "גיבור הכיתה", className: room.className });
    refresh();
    return { ok: "תוכן דוגמה נוסף (רק לסוגים שהיו ריקים)." };
  }
  if (op === "catalog") {
    await syncCatalog(prisma);
    refresh();
    return { ok: "קטלוג המשחקים וההישגים סונכרן עם הקוד." };
  }
  if (op === "clear-placeholders") {
    const res = await prisma.childProfile.deleteMany({ where: { classRoomId: room.id, isPlaceholder: true, parentId: null } });
    refresh();
    return { ok: `נמחקו ${res.count} ילדי דוגמה שלא נרשמו.` };
  }
  return { error: "פעולה לא מוכרת." };
}

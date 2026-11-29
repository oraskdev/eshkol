"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Audience, MissionType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom, getSettings } from "@/lib/classroom";
import { teacherCan, type TeacherCap } from "@/lib/teacher-permissions";
import { getGame } from "@/lib/games/registry";
import { parseDateInput } from "@/lib/dates";
import { awardManualAchievement } from "@/lib/services/progress";
import { audit } from "@/lib/services/activity";
import type { FormState } from "@/components/ui/forms";

const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").replace(/[<>]/g, "").trim().slice(0, max);
const emojiOf = (form: FormData, fallback: string) => text(form, "emoji", 8) || fallback;
const intIn = (v: FormDataEntryValue | null, lo: number, hi: number, d: number) => {
  const n = Number(v);
  return Number.isInteger(n) ? Math.min(hi, Math.max(lo, n)) : d;
};

const DENIED = "אין לך הרשאה לשנות את זה. רק מנהל/ת הכיתה יכול/ה.";

/** `cap` = the edit permission this action needs (enforced on the server, not just hidden in the UI). */
async function ctx(cap: TeacherCap) {
  const auth = await requireZone("teacher");
  const room = await getClassRoom();
  const allowed = teacherCan(auth.role, await getSettings(room.id), cap);
  return { auth, room, allowed };
}

export async function saveMissionAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room, allowed } = await ctx("missions");
  if (!allowed) return { error: DENIED };
  const title = text(form, "title", 80);
  const description = text(form, "description", 400);
  if (!title || !description) return { error: "צריך כותרת ותיאור למשימה." };
  const type = (["GENERAL", "GAME", "STORY", "REAL_WORLD"].includes(String(form.get("type"))) ? form.get("type") : "GENERAL") as MissionType;
  const gameSlug = type === "GAME" ? String(form.get("gameSlug") ?? "") : null;
  if (type === "GAME" && !getGame(gameSlug ?? "")?.playable) return { error: "בחרו משחק למשימה." };
  const endsAt = parseDateInput(String(form.get("endsAt") ?? ""));
  const data = {
    title, description, type, gameSlug, emoji: emojiOf(form, "⭐"),
    rewardStars: intIn(form.get("rewardStars"), 0, 5, 2), rewardCoins: intIn(form.get("rewardCoins"), 0, 50, 10),
    isPublished: form.get("isPublished") === "on",
    endsAt: endsAt ? new Date(endsAt.getTime() + 864e5 - 1) : null,
  };
  const id = String(form.get("id") ?? "");
  if (id) {
    const res = await prisma.mission.updateMany({ where: { id, classRoomId: room.id }, data });
    if (res.count === 0) return { error: "המשימה לא נמצאה." };
  } else {
    await prisma.mission.create({ data: { ...data, classRoomId: room.id, createdById: auth.userId } });
  }
  await audit(auth.userId, id ? "MISSION_UPDATED" : "MISSION_CREATED", id || title);
  revalidatePath("/", "layout");
  if (id) redirect("/teacher/missions");
  return { ok: "המשימה נשמרה ✅" };
}

export async function deleteMissionAction(form: FormData) {
  const { auth, room, allowed } = await ctx("missions");
  if (!allowed) return;
  await prisma.mission.deleteMany({ where: { id: String(form.get("id")), classRoomId: room.id } });
  await audit(auth.userId, "MISSION_DELETED", String(form.get("id")));
  revalidatePath("/", "layout");
}

export async function saveAnnouncementAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room, allowed } = await ctx("announcements");
  if (!allowed) return { error: DENIED };
  const title = text(form, "title", 80);
  const body = text(form, "body", 800);
  if (!title || !body) return { error: "צריך כותרת ותוכן להודעה." };
  const audience = (["ALL", "PARENTS", "CHILDREN"].includes(String(form.get("audience"))) ? form.get("audience") : "ALL") as Audience;
  const expires = parseDateInput(String(form.get("expiresAt") ?? ""));
  await prisma.announcement.create({
    data: { classRoomId: room.id, title, body, audience, emoji: emojiOf(form, "📣"), pinned: form.get("pinned") === "on", expiresAt: expires ? new Date(expires.getTime() + 864e5 - 1) : null, createdById: auth.userId },
  });
  revalidatePath("/", "layout");
  return { ok: "ההודעה פורסמה ✅" };
}

export async function deleteAnnouncementAction(form: FormData) {
  const { room, allowed } = await ctx("announcements");
  if (!allowed) return;
  await prisma.announcement.deleteMany({ where: { id: String(form.get("id")), classRoomId: room.id } });
  revalidatePath("/", "layout");
}

export async function saveCelebrationAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room, allowed } = await ctx("celebrations");
  if (!allowed) return { error: DENIED };
  const title = text(form, "title", 80);
  const date = parseDateInput(String(form.get("date") ?? ""));
  if (!title || !date) return { error: "צריך כותרת ותאריך." };
  const childId = String(form.get("childId") ?? "");
  const child = childId ? await prisma.childProfile.findFirst({ where: { id: childId, classRoomId: room.id } }) : null;
  await prisma.birthdayEvent.create({ data: { classRoomId: room.id, childId: child?.id ?? null, title, message: text(form, "message", 400), date, createdById: auth.userId } });
  revalidatePath("/", "layout");
  return { ok: "החגיגה נוספה ללוח 🎉" };
}

export async function deleteCelebrationAction(form: FormData) {
  const { room, allowed } = await ctx("celebrations");
  if (!allowed) return;
  await prisma.birthdayEvent.deleteMany({ where: { id: String(form.get("id")), classRoomId: room.id } });
  revalidatePath("/", "layout");
}

export async function awardBadgeAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, room, allowed } = await ctx("badges");
  if (!allowed) return { error: DENIED };
  const child = await prisma.childProfile.findFirst({ where: { id: String(form.get("childId")), classRoomId: room.id } });
  if (!child) return { error: "בחרו תלמיד/ה." };
  const ok = await awardManualAchievement(child.id, String(form.get("key")));
  if (!ok) return { error: "לא ניתן להעניק את ההישג הזה." };
  await audit(auth.userId, "BADGE_AWARDED", child.id, { key: String(form.get("key")) });
  revalidatePath("/", "layout");
  return { ok: `ההישג הוענק ל${child.firstName} 🌟` };
}

export async function updateGreetingAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, allowed } = await ctx("profile");
  if (!allowed) return { error: DENIED };
  if (!auth.teacherProfileId) return { error: "אין פרופיל מורה לחשבון הזה." };
  await prisma.teacherProfile.update({ where: { id: auth.teacherProfileId }, data: { greeting: text(form, "greeting", 160) || "בוקר טוב כיתה!", avatarStyle: intIn(form.get("avatarStyle"), 0, 3, 0) } });
  revalidatePath("/", "layout");
  return { ok: "נשמר ✅" };
}

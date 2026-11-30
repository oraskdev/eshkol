"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom, ownChildren } from "@/lib/classroom";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { parseDateInput } from "@/lib/dates";
import { saveChildPhoto, deleteChildImages } from "@/lib/services/photos";
import { resetChildDevice, setSharedDisplay } from "@/lib/services/onboarding";
import { createDeletionRequest } from "@/lib/services/privacy";
import { aiAvatarEnabled, generateAiAvatar } from "@/lib/avatar/pipeline";
import { hashPassword, verifyPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { audit, logActivity } from "@/lib/services/activity";
import { MAX_UPLOAD_BYTES, UPLOAD_ERROR_HE } from "@/lib/upload";
import type { FormState } from "@/components/ui/forms";

/**
 * Every parent action resolves the child from the caller's OWN children —
 * a child id from the browser is only ever used to pick among those.
 */
async function myChild(form: FormData) {
  const auth = await requireZone("parent");
  const kids = await ownChildren(auth);
  const child = kids.find((k) => k.id === String(form.get("childId"))) ?? null;
  return { auth, child };
}

export async function updateProfileAction(_: FormState, form: FormData): Promise<FormState> {
  const { child } = await myChild(form);
  if (!child) return { error: "לא נמצא ילד/ה מתאים/ה." };
  const config = parseAvatarConfig(Object.fromEntries(form.entries()), child.id);
  const nickname = String(form.get("nickname") ?? "").replace(/[<>]/g, "").trim().slice(0, 20);
  await prisma.$transaction([
    prisma.childProfile.update({ where: { id: child.id }, data: { nickname: nickname || null, birthday: parseDateInput(String(form.get("birthday") ?? "")), avatarConfig: config as Prisma.InputJsonValue } }),
    prisma.avatarAsset.updateMany({ where: { childId: child.id, kind: "SVG_CONFIG" }, data: { isActive: false } }),
    prisma.avatarAsset.create({ data: { childId: child.id, kind: "SVG_CONFIG", config: config as Prisma.InputJsonValue } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: "הפרופיל נשמר ✅" };
}

export async function uploadPhotoAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, child } = await myChild(form);
  if (!child) return { error: "לא נמצא ילד/ה מתאים/ה." };
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return { error: UPLOAD_ERROR_HE.empty };
  if (file.size > MAX_UPLOAD_BYTES) return { error: UPLOAD_ERROR_HE.too_large };
  const res = await saveChildPhoto(child.id, Buffer.from(await file.arrayBuffer()));
  if (!res.ok) return { error: UPLOAD_ERROR_HE[res.error] };
  await logActivity("PHOTO_UPLOADED", { classRoomId: child.classRoomId, userId: auth.userId, childId: child.id });
  revalidatePath("/parent/settings");
  return { ok: "התמונה עודכנה ✅" };
}

export async function deletePhotoAction(form: FormData) {
  const { auth, child } = await myChild(form);
  if (!child) return;
  await deleteChildImages(child.id);
  await audit(auth.userId, "PARENT_DELETED_PHOTO", child.id);
  revalidatePath("/", "layout");
}

export async function aiAvatarAction(_: FormState, form: FormData): Promise<FormState> {
  const { child } = await myChild(form);
  if (!child) return { error: "לא נמצא ילד/ה מתאים/ה." };
  if (!aiAvatarEnabled()) return { error: "יצירת דמות ב־AI אינה פעילה כרגע." };
  const room = await getClassRoom();
  const res = await generateAiAvatar(child.id, room);
  revalidatePath("/", "layout");
  return res.ok ? { ok: "הדמות נוצרה ✨" } : { error: res.error === "NO_PHOTO" ? "צריך קודם להעלות תמונה." : "לא הצלחנו ליצור דמות הפעם. נסו שוב מאוחר יותר." };
}

export async function sharedDisplayAction(form: FormData) {
  const { auth, child } = await myChild(form);
  if (!child) return;
  await setSharedDisplay(child.id, auth.userId, form.get("granted") === "1");
  revalidatePath("/", "layout");
}

/** Disconnect the child's device and allow the invite code to connect a device once more. */
export async function resetChildDeviceAction(form: FormData) {
  const { auth, child } = await myChild(form);
  if (!child) return;
  await resetChildDevice(child.id);
  await audit(auth.userId, "CHILD_DEVICE_RESET", child.id);
  revalidatePath("/parent/settings");
}

export async function deletionRequestAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, child } = await myChild(form);
  if (!child) return { error: "לא נמצא ילד/ה מתאים/ה." };
  const scope = form.get("scope") === "FULL" ? "FULL" : "PHOTO_ONLY";
  if (scope === "FULL" && form.get("confirm") !== "on") return { error: "כדי לבקש מחיקה מלאה צריך לסמן את תיבת האישור." };
  await createDeletionRequest(child.id, auth.userId, scope, String(form.get("reason") ?? ""));
  revalidatePath("/parent/settings");
  return { ok: "הבקשה נשלחה למנהל הכיתה ותטופל בהקדם." };
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const auth = await requireZone("parent");
  const next = String(form.get("next") ?? "");
  if (next.length < MIN_PASSWORD_LENGTH) return { error: "הסיסמה החדשה צריכה להיות באורך 8 תווים לפחות." };
  const user = await prisma.user.findUniqueOrThrow({ where: { id: auth.userId } });
  if (user.passwordHash && !(await verifyPassword(String(form.get("current") ?? ""), user.passwordHash))) return { error: "הסיסמה הנוכחית לא נכונה." };
  await prisma.user.update({ where: { id: auth.userId }, data: { passwordHash: await hashPassword(next) } });
  // Sign out every other device.
  await prisma.session.deleteMany({ where: { userId: auth.userId, id: { not: auth.sessionId }, childDevice: false } });
  return { ok: "הסיסמה הוחלפה ✅" };
}

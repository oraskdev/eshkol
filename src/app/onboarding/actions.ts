"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { ConsentType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { createSession, getAuth, requireAuth } from "@/lib/auth/session";
import { ownChildren } from "@/lib/classroom";
import { clearInviteCookie, readInviteCookie } from "@/lib/onboarding-cookie";
import { claimChildDevice, finishOnboarding, recordConsents, redeemInvite, registerInviteMismatch, REQUIRED_CONSENTS } from "@/lib/services/onboarding";
import { cookies } from "next/headers";
import { CHILD_COOKIE } from "@/lib/classroom";
import { saveChildPhoto } from "@/lib/services/photos";
import { getOrCreatePet } from "@/lib/services/pets";
import { grantAchievements, touchChild } from "@/lib/services/progress";
import { logActivity } from "@/lib/services/activity";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { parseDateInput } from "@/lib/dates";
import { UPLOAD_ERROR_HE, MAX_UPLOAD_BYTES } from "@/lib/upload";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import type { FormState } from "@/components/ui/forms";

export async function confirmChildAction(form: FormData) {
  const inviteId = await readInviteCookie();
  if (!inviteId) redirect("/invite?e=expired");
  if (form.get("answer") === "yes") redirect("/onboarding/account");
  await registerInviteMismatch(inviteId);
  await clearInviteCookie();
  redirect("/invite?e=mismatch");
}

/** Second use of the code: this device becomes the child's own, locked in child mode. */
export async function connectChildDeviceAction(form: FormData) {
  const inviteId = await readInviteCookie();
  if (!inviteId) redirect("/invite?e=expired");
  if (form.get("answer") !== "yes") {
    await clearInviteCookie();
    redirect("/invite");
  }
  if (!rateLimit(`device:${await clientIp()}`, 120, 10 * 60_000)) redirect("/invite?e=busy");
  // A grown-up already signed in on this phone must not lock their own device into child mode.
  const current = await getAuth();
  if (current && !current.childView) {
    await clearInviteCookie();
    redirect("/invite?e=grownup");
  }
  const res = await claimChildDevice(inviteId);
  await clearInviteCookie();
  if (!res.ok) redirect("/invite?e=device");
  await createSession(res.userId, true, true);
  (await cookies()).set(CHILD_COOKIE, res.childId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 365 * 86400 });
  await logActivity("LOGIN", { classRoomId: res.classRoomId, userId: res.userId, childId: res.childId, meta: { via: "child_device" } });
  await touchChild(res.childId);
  await grantAchievements(res.childId);
  redirect("/world/tour?welcome=1");
}

export async function createAccountAction(_: FormState, form: FormData): Promise<FormState> {
  const inviteId = await readInviteCookie();
  if (!inviteId) redirect("/invite?e=expired");
  if (!rateLimit(`signup:${await clientIp()}`, 120, 10 * 60_000)) return { error: "יותר מדי ניסיונות. נסו שוב בעוד כמה דקות." };
  const password = String(form.get("password") ?? "");
  if (password !== String(form.get("password2") ?? "")) return { error: "הסיסמאות לא זהות." };
  const res = await redeemInvite({
    inviteId,
    email: String(form.get("email") ?? ""),
    password,
    displayName: String(form.get("name") ?? ""),
    phone: String(form.get("phone") ?? ""),
  });
  if (!res.ok) {
    const msg = {
      invite_unavailable: "הקוד כבר נוצל או שאינו בתוקף.",
      email_taken: "האימייל הזה כבר רשום. נסו להיכנס עם הסיסמה.",
      weak_password: "הסיסמה צריכה להיות באורך 8 תווים לפחות.",
      bad_email: "כתובת האימייל לא תקינה.",
    }[res.reason];
    return { error: msg };
  }
  await clearInviteCookie();
  await createSession(res.userId);
  redirect("/onboarding/consent");
}

/** The child currently being onboarded by the logged-in parent. */
async function onboardingChild() {
  const auth = await requireAuth();
  const child = (await ownChildren(auth)).find((c) => c.onboardingStep < 5);
  if (!child) redirect("/world");
  return { auth, child };
}

export async function consentAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, child } = await onboardingChild();
  const granted = REQUIRED_CONSENTS.filter((c) => form.get(c.type) === "on").map((c) => c.type as ConsentType);
  const ok = await recordConsents(child.id, auth.userId, granted, form.get("SHARED_DISPLAY") === "on");
  if (!ok) return { error: "כדי להמשיך צריך לאשר את כל הסעיפים המסומנים בכוכבית." };
  redirect("/onboarding/photo");
}

export async function photoAction(_: FormState, form: FormData): Promise<FormState> {
  const { auth, child } = await onboardingChild();
  if (child.onboardingStep < 2) redirect("/onboarding/consent");
  if (form.get("skip") !== "1") {
    const file = form.get("photo");
    if (!(file instanceof File) || file.size === 0) return { error: UPLOAD_ERROR_HE.empty };
    if (file.size > MAX_UPLOAD_BYTES) return { error: UPLOAD_ERROR_HE.too_large };
    const res = await saveChildPhoto(child.id, Buffer.from(await file.arrayBuffer()));
    if (!res.ok) return { error: UPLOAD_ERROR_HE[res.error] };
    await logActivity("PHOTO_UPLOADED", { classRoomId: child.classRoomId, userId: auth.userId, childId: child.id });
  }
  await prisma.childProfile.update({ where: { id: child.id }, data: { onboardingStep: Math.max(child.onboardingStep, 3) } });
  redirect("/onboarding/profile");
}

export async function profileAction(_: FormState, form: FormData): Promise<FormState> {
  const { child } = await onboardingChild();
  if (child.onboardingStep < 2) redirect("/onboarding/consent");
  const nickname = String(form.get("nickname") ?? "").replace(/[<>]/g, "").trim().slice(0, 20);
  const config = parseAvatarConfig(Object.fromEntries(form.entries()), child.id);
  await prisma.$transaction([
    prisma.childProfile.update({
      where: { id: child.id },
      data: { nickname: nickname || null, birthday: parseDateInput(String(form.get("birthday") ?? "")), avatarConfig: config as Prisma.InputJsonValue, onboardingStep: 4 },
    }),
    prisma.avatarAsset.updateMany({ where: { childId: child.id, kind: "SVG_CONFIG" }, data: { isActive: false } }),
    prisma.avatarAsset.create({ data: { childId: child.id, kind: "SVG_CONFIG", config: config as Prisma.InputJsonValue, provider: "svg" } }),
  ]);
  redirect("/onboarding/done");
}

export async function enterWorldAction() {
  const { auth, child } = await onboardingChild();
  if (child.onboardingStep < 4) redirect("/onboarding/consent");
  await finishOnboarding(child.id, auth.userId, child.classRoomId);
  await getOrCreatePet(child.id);
  await touchChild(child.id);
  await grantAchievements(child.id);
  revalidatePath("/", "layout");
  redirect("/world/tour?welcome=1");
}

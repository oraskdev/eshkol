"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { unsign } from "@/lib/auth/tokens";
import { createSession, destroySession, getAuth } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { failureLimited, LIMITS, rateLimit, recordFailure } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { logActivity } from "@/lib/services/activity";
import { touchChild, grantAchievements } from "@/lib/services/progress";
import type { FormState } from "@/components/ui/forms";

// Constant-time-ish: compare against a dummy hash when the user is unknown.
const DUMMY_HASH = "$2b$11$C6UzMDM.H6dfI/f/IKcEeO5vS0c8y0Qe7r9g1m3G1Jf8mJ8p1yX1e";

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const ip = await clientIp();
  // Only failed attempts count (many parents may share one school IP).
  if (failureLimited(`login-fail:${ip}`, LIMITS.loginFailuresPerIp, 10 * 60_000) || failureLimited(`login-fail:${email}`, LIMITS.loginFailuresPerEmail, 10 * 60_000)) {
    return { error: "יותר מדי ניסיונות שגויים. נסו שוב בעוד כמה דקות." };
  }
  const user = email ? await prisma.user.findUnique({ where: { email }, include: { parentProfile: { include: { children: true } } } }) : null;
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok || user.disabled) {
    recordFailure(`login-fail:${ip}`);
    if (email) recordFailure(`login-fail:${email}`);
    return { error: "האימייל או הסיסמה לא נכונים." };
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), lastSeenAt: new Date() } });
  await createSession(user.id);
  const child = user.parentProfile?.children[0];
  await logActivity("LOGIN", { userId: user.id, childId: child?.id, classRoomId: child?.classRoomId });
  if (child && child.onboardingStep >= 5) {
    await touchChild(child.id);
    await grantAchievements(child.id);
  }
  redirect(homeFor(user.role));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

/** Parent hands the device to the child: lock the grown-up zones. */
export async function enterChildModeAction() {
  const auth = await getAuth();
  if (auth) await prisma.session.update({ where: { id: auth.sessionId }, data: { childView: true } });
  redirect("/world");
}

/** Grown-up gate: re-enter the password to leave child mode. */
export async function exitChildModeAction(_: FormState, form: FormData): Promise<FormState> {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  // A child's own device never unlocks the grown-up zones.
  if (auth.childDevice) return { error: "במכשיר של הילד/ה אין אזור הורים. היכנסו מהמכשיר שלכם." };
  if (!rateLimit(`gate:${auth.userId}`, 8, 10 * 60_000)) return { error: "יותר מדי ניסיונות. נסו שוב בעוד כמה דקות." };
  const user = await prisma.user.findUniqueOrThrow({ where: { id: auth.userId } });
  if (user.passwordHash) {
    if (!(await verifyPassword(String(form.get("password") ?? ""), user.passwordHash))) return { error: "הסיסמה לא נכונה." };
  } else {
    // Google-only account: a grown-up arithmetic question instead of a password.
    const raw = unsign(String(form.get("token") ?? ""));
    const [answer, exp] = (raw ?? "").split(":");
    if (!raw || Number(exp) < Date.now() || String(form.get("answer") ?? "").trim() !== answer) return { error: "התשובה לא נכונה. נסו שוב." };
  }
  await prisma.session.update({ where: { id: auth.sessionId }, data: { childView: false } });
  redirect(auth.role === "PARENT" ? "/parent" : homeFor(auth.role));
}

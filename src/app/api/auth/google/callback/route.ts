import { finishLearningGoogle } from "@/lib/learning/google";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { appOrigin, exchangeGoogleCode, googleEnabled, googleRedirectUri } from "@/lib/auth/google";
import { clearInviteCookie, readInviteCookie } from "@/lib/onboarding-cookie";
import { redeemInvite } from "@/lib/services/onboarding";
import { logActivity } from "@/lib/services/activity";
import { grantAchievements, touchChild } from "@/lib/services/progress";

export const dynamic = "force-dynamic";

/**
 * Google never creates an account on its own: a Google identity either
 * matches an existing user, or completes an invite that was just validated.
 * Invite-only access stays intact.
 */
export async function GET(req: Request) {
  if(new URL(req.url).searchParams.get("state")?.startsWith("learning.")) return finishLearningGoogle(req);
  const origin = appOrigin(req);
  const go = (path: string) => NextResponse.redirect(`${origin}${path}`);
  if (!googleEnabled()) return go("/login");
  const url = new URL(req.url);
  const jar = await cookies();
  const expected = jar.get("eshkol_gstate")?.value;
  jar.delete("eshkol_gstate");
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) return go("/login?e=google");

  const id = await exchangeGoogleCode(code, googleRedirectUri(req));
  if (!id) return go("/login?e=google");

  let user = await prisma.user.findUnique({ where: { googleSub: id.sub }, include: { parentProfile: { include: { children: true } } } });
  if (!user) {
    // First Google login of an existing (password) account with the same verified email.
    const byEmail = await prisma.user.findUnique({ where: { email: id.email } });
    if (byEmail && !byEmail.googleSub) {
      user = await prisma.user.update({ where: { id: byEmail.id }, data: { googleSub: id.sub }, include: { parentProfile: { include: { children: true } } } });
    }
  }
  if (user) {
    if (user.disabled) return go("/login?e=google");
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), lastSeenAt: new Date() } });
    await createSession(user.id);
    const child = user.parentProfile?.children[0];
    await logActivity("LOGIN", { userId: user.id, childId: child?.id, classRoomId: child?.classRoomId, meta: { via: "google" } });
    if (child && child.onboardingStep >= 5) {
      await touchChild(child.id);
      await grantAchievements(child.id);
    }
    return go(homeFor(user.role));
  }

  const inviteId = await readInviteCookie();
  if (!inviteId) return go("/login?e=google_noaccount");
  const res = await redeemInvite({ inviteId, email: id.email, googleSub: id.sub, displayName: id.name });
  if (!res.ok) return go("/invite?e=expired");
  await clearInviteCookie();
  await createSession(res.userId);
  return go("/onboarding/consent");
}

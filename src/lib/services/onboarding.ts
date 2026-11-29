import type { ConsentType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/auth/password";
import { isInviteCodeShape, MAX_INVITE_ATTEMPTS, normalizeInviteCode } from "@/lib/invite";
import { logActivity } from "./activity";

export const CONSENT_VERSION = "1.0";

/** The consents a parent must give before the child can enter the world. */
export const REQUIRED_CONSENTS: { type: ConsentType; textHe: string }[] = [
  { type: "GUARDIAN", textHe: "אני ההורה או האפוטרופוס החוקי של הילד/ה." },
  { type: "PHOTO_UPLOAD", textHe: "אני מאשר/ת להעלות תמונה של הילד/ה. התמונה המקורית גלויה רק לי ולמנהל המערכת." },
  { type: "AVATAR_GENERATION", textHe: "אני מאשר/ת ליצור לילד/ה דמות מצוירת (אווטאר) בסגנון קריקטורה עם חולצת בית הספר." },
  { type: "PRIVATE_CLASS_CONTENT", textHe: "אני מבין/ה שהתוכן פרטי וסגור למשפחות הכיתה בלבד, ולא אשתף אותו מחוץ לכיתה." },
  { type: "DELETION_RIGHT", textHe: "ידוע לי שאפשר לבקש בכל רגע למחוק את התמונה או את כל המידע של הילד/ה." },
];

/**
 * A code works twice: first for the PARENT (creates the account, records
 * consent), then once more to connect the CHILD's own device in locked
 * child mode. `mode` says which of the two this lookup is.
 */
export type InviteLookup =
  | { ok: true; mode: "parent" | "child_device"; inviteId: string; childId: string; childFirstName: string }
  | { ok: false; reason: "invalid" | "used" | "revoked" | "expired" | "locked" | "parent_first" };

/**
 * Validates an invite code. Failed guesses that hit a real-looking code are
 * counted on the code itself, so a code locks after too many wrong tries
 * regardless of where the guesses come from.
 */
export async function lookupInvite(rawCode: string): Promise<InviteLookup> {
  const code = normalizeInviteCode(rawCode);
  if (!isInviteCodeShape(code)) return { ok: false, reason: "invalid" };
  const invite = await prisma.inviteCode.findUnique({ where: { code }, include: { child: true } });
  if (!invite) return { ok: false, reason: "invalid" };
  if (invite.failedAttempts >= MAX_INVITE_ATTEMPTS) return { ok: false, reason: "locked" };
  if (invite.status === "REVOKED") return { ok: false, reason: "revoked" };
  if (invite.status === "USED") {
    if (invite.childDeviceUsedAt) return { ok: false, reason: "used" };
    // The parent must have finished registration and consent before a child device may connect.
    if (!invite.child.parentId || invite.child.onboardingStep < 5) return { ok: false, reason: "parent_first" };
    return { ok: true, mode: "child_device", inviteId: invite.id, childId: invite.childId, childFirstName: invite.child.firstName };
  }
  if (invite.expiresAt && invite.expiresAt < new Date()) return { ok: false, reason: "expired" };
  return { ok: true, mode: "parent", inviteId: invite.id, childId: invite.childId, childFirstName: invite.child.firstName };
}

/**
 * Second use of a code: connects the child's own device. Claimed atomically,
 * so it can happen exactly once (until a parent or the admin resets it).
 * Returns the parent account the locked child session will run under.
 */
export async function claimChildDevice(inviteId: string): Promise<{ ok: true; userId: string; childId: string; classRoomId: string } | { ok: false }> {
  const invite = await prisma.inviteCode.findUnique({ where: { id: inviteId }, include: { child: { include: { parent: true } } } });
  if (!invite || invite.status !== "USED" || !invite.child.parent || invite.child.onboardingStep < 5) return { ok: false };
  const claimed = await prisma.inviteCode.updateMany({ where: { id: inviteId, status: "USED", childDeviceUsedAt: null }, data: { childDeviceUsedAt: new Date() } });
  if (claimed.count !== 1) return { ok: false };
  return { ok: true, userId: invite.child.parent.userId, childId: invite.childId, classRoomId: invite.child.classRoomId };
}

/** Disconnects the child's device(s) and lets the code be used once more for a device. */
export async function resetChildDevice(childId: string) {
  const child = await prisma.childProfile.findUnique({ where: { id: childId }, include: { parent: true } });
  if (!child) return;
  await prisma.$transaction([
    ...(child.parent ? [prisma.session.deleteMany({ where: { userId: child.parent.userId, childDevice: true } })] : []),
    prisma.inviteCode.updateMany({ where: { childId }, data: { childDeviceUsedAt: null } }),
  ]);
}

/** Parent said "this is not my child" after entering a code → count it. */
export async function registerInviteMismatch(inviteId: string) {
  await prisma.inviteCode.update({ where: { id: inviteId }, data: { failedAttempts: { increment: 1 } } });
}

export type RedeemResult =
  | { ok: true; userId: string; childId: string }
  | { ok: false; reason: "invite_unavailable" | "email_taken" | "weak_password" | "bad_email" };

/**
 * Turns an invite into a parent account linked to exactly one child.
 * Runs in a transaction and re-checks the invite inside it, so a code can
 * never be redeemed twice.
 */
export async function redeemInvite(input: {
  inviteId: string;
  email: string;
  /** Either a password or a verified Google identity is required. */
  password?: string;
  googleSub?: string;
  displayName: string;
  phone?: string;
}): Promise<RedeemResult> {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { ok: false, reason: "bad_email" };
  let passwordHash: string | null = null;
  if (!input.googleSub) {
    const pw = input.password ?? "";
    if (pw.length < MIN_PASSWORD_LENGTH || pw.length > 200) return { ok: false, reason: "weak_password" };
    passwordHash = await hashPassword(pw);
  }

  try {
    return await prisma.$transaction(async (tx) => {
      // Atomic claim: only one concurrent redeemer can flip ACTIVE → USED.
      const claimed = await tx.inviteCode.updateMany({
        where: { id: input.inviteId, status: "ACTIVE", OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] },
        data: { status: "USED", usedAt: new Date() },
      });
      if (claimed.count !== 1) return { ok: false as const, reason: "invite_unavailable" as const };
      const invite = await tx.inviteCode.findUniqueOrThrow({ where: { id: input.inviteId }, include: { child: true } });
      if (invite.child.parentId) throw new Error("ROLLBACK:invite_unavailable");
      if (await tx.user.findUnique({ where: { email } })) throw new Error("ROLLBACK:email_taken");

      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          googleSub: input.googleSub ?? null,
          role: "PARENT",
          displayName: input.displayName.trim().slice(0, 60) || "הורה",
          lastLoginAt: new Date(),
          parentProfile: { create: { phone: input.phone?.trim().slice(0, 20) || null } },
        },
        include: { parentProfile: true },
      });
      await tx.inviteCode.update({ where: { id: invite.id }, data: { usedByUserId: user.id } });
      await tx.childProfile.update({
        where: { id: invite.childId },
        data: { parentId: user.parentProfile!.id, onboardingStep: 1 },
      });
      return { ok: true as const, userId: user.id, childId: invite.childId };
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "ROLLBACK:email_taken") return { ok: false, reason: "email_taken" };
    if (msg === "ROLLBACK:invite_unavailable") return { ok: false, reason: "invite_unavailable" };
    throw e;
  }
}

/** Records every required consent. Returns false if any is missing. */
export async function recordConsents(childId: string, parentUserId: string, granted: ConsentType[], sharedDisplay: boolean): Promise<boolean> {
  const missing = REQUIRED_CONSENTS.some((c) => !granted.includes(c.type));
  if (missing) return false;
  await prisma.$transaction([
    ...REQUIRED_CONSENTS.map((c) =>
      prisma.consentRecord.create({ data: { childId, parentUserId, type: c.type, granted: true, version: CONSENT_VERSION } }),
    ),
    prisma.consentRecord.create({ data: { childId, parentUserId, type: "SHARED_DISPLAY", granted: sharedDisplay, version: CONSENT_VERSION } }),
    prisma.childProfile.update({ where: { id: childId }, data: { sharedDisplay, onboardingStep: 2 } }),
  ]);
  return true;
}

/** Parent toggles the optional "show my child's avatar to the class" consent. */
export async function setSharedDisplay(childId: string, parentUserId: string, granted: boolean) {
  await prisma.$transaction([
    prisma.consentRecord.updateMany({ where: { childId, type: "SHARED_DISPLAY", revokedAt: null }, data: { revokedAt: new Date() } }),
    prisma.consentRecord.create({ data: { childId, parentUserId, type: "SHARED_DISPLAY", granted, version: CONSENT_VERSION } }),
    prisma.childProfile.update({ where: { id: childId }, data: { sharedDisplay: granted, ...(granted ? {} : { showInGallery: false }) } }),
  ]);
}

export async function hasRequiredConsents(childId: string): Promise<boolean> {
  const rows = await prisma.consentRecord.findMany({ where: { childId, granted: true, revokedAt: null }, select: { type: true } });
  const have = new Set(rows.map((r) => r.type));
  return REQUIRED_CONSENTS.every((c) => have.has(c.type));
}

export async function finishOnboarding(childId: string, userId: string, classRoomId: string) {
  await prisma.childProfile.update({ where: { id: childId }, data: { onboardingStep: 5 } });
  await logActivity("ONBOARDED", { classRoomId, userId, childId });
}

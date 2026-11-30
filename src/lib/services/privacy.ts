import { Prisma, type DeletionScope } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateInviteCode } from "@/lib/invite";
import { deleteChildImages } from "./photos";
import { audit } from "./activity";

export async function createDeletionRequest(childId: string, requestedById: string, scope: DeletionScope, reason?: string) {
  const child = await prisma.childProfile.findUniqueOrThrow({ where: { id: childId } });
  return prisma.deletionRequest.create({
    data: { childId, childName: child.firstName, requestedById, scope, reason: reason?.slice(0, 500) || null },
  });
}

/**
 * Executes a deletion.
 *  PHOTO_ONLY — removes stored images, keeps the account.
 *  FULL       — removes images, progress, pet, consents, the parent account
 *               and its sessions. The roster row is reset to a blank
 *               "invited" seat with a fresh invite code so the family can
 *               re-join later if they wish. Nothing personal is kept.
 */
export async function executeDeletion(childId: string, scope: DeletionScope, handledById: string | null) {
  await deleteChildImages(childId);
  if (scope === "FULL") {
    const child = await prisma.childProfile.findUniqueOrThrow({ where: { id: childId }, include: { parent: { include: { children: true, user: { select: { role: true, isSuperAdmin: true } } } } } });
    // Only a plain parent account is removed. A staff member (admin / super admin / teacher)
    // who is also this child's parent keeps their account; the child is just unlinked.
    const removeParentAccount = !!child.parent && child.parent.children.length <= 1 && child.parent.user.role === "PARENT" && !child.parent.user.isSuperAdmin;
    await prisma.$transaction(async (tx) => {
      await tx.gameSession.deleteMany({ where: { childId } });
      await tx.childAchievement.deleteMany({ where: { childId } });
      await tx.missionCompletion.deleteMany({ where: { childId } });
      await tx.storyView.deleteMany({ where: { childId } });
      await tx.story.deleteMany({ where: { forChildId: childId } });
      await tx.activityLog.deleteMany({ where: { childId } });
      await tx.pet.deleteMany({ where: { childId } });
      await tx.avatarAsset.deleteMany({ where: { childId } });
      await tx.consentRecord.deleteMany({ where: { childId } });
      await tx.birthdayEvent.deleteMany({ where: { childId } });
      await tx.inviteCode.deleteMany({ where: { childId } });
      if (removeParentAccount) await tx.passwordReset.deleteMany({ where: { userId: child.parent!.userId } });
      await tx.childProfile.update({
        where: { id: childId },
        data: {
          parentId: null, nickname: null, birthday: null, avatarConfig: Prisma.DbNull, sharedDisplay: false, showInGallery: false,
          onboardingStep: 0, stars: 0, coins: 0, streakDays: 0, lastActiveDate: null,
        },
      });
      await tx.inviteCode.create({ data: { childId, code: generateInviteCode() } });
      // Remove the parent account when this was their only child.
      if (removeParentAccount) await tx.user.delete({ where: { id: child.parent!.userId } });
    });
  }
  await prisma.deletionRequest.updateMany({
    where: { childId, status: "PENDING", ...(scope === "PHOTO_ONLY" ? { scope: "PHOTO_ONLY" } : {}) },
    data: { status: "COMPLETED", handledById, handledAt: new Date() },
  });
  await audit(handledById, "CHILD_DATA_DELETED", childId, { scope });
}

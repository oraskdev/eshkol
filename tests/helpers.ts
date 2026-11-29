import { prisma } from "@/lib/db";
import { addChildren, syncCatalog } from "@/lib/seed-content";
import { redeemInvite, recordConsents, REQUIRED_CONSENTS } from "@/lib/services/onboarding";

export { prisma };

export async function resetDb() {
  const tables = await prisma.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
}

export async function makeClass(names = ["דנה", "יואב", "נועה"]) {
  await syncCatalog(prisma);
  const room = await prisma.classRoom.create({ data: { slug: `c-${Math.random().toString(36).slice(2)}` } });
  const children = await addChildren(prisma, room.id, names.map((firstName) => ({ firstName })));
  return { room, children };
}

/** A fully onboarded family for one child. */
export async function onboard(childId: string, email: string) {
  const invite = await prisma.inviteCode.findUniqueOrThrow({ where: { childId } });
  const res = await redeemInvite({ inviteId: invite.id, email, password: "password123", displayName: "הורה" });
  if (!res.ok) throw new Error("redeem failed: " + res.reason);
  await recordConsents(childId, res.userId, REQUIRED_CONSENTS.map((c) => c.type), false);
  await prisma.childProfile.update({ where: { id: childId }, data: { onboardingStep: 5 } });
  const user = await prisma.user.findUniqueOrThrow({ where: { id: res.userId }, include: { parentProfile: true } });
  return { userId: user.id, parentProfileId: user.parentProfile!.id };
}

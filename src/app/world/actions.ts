"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePlayableChild } from "@/lib/classroom";
import { completeMission, grantAchievements, recordGameSession, type GameOutcome } from "@/lib/services/progress";
import { buyAccessory, hatchPet, petAct, toggleAccessory } from "@/lib/services/pets";
import { logActivity } from "@/lib/services/activity";
import type { PetAction } from "@/lib/pet";

export type FinishResult = { preview: true } | ({ preview: false } & GameOutcome) | { error: true };

export async function finishGameAction(input: { slug: string; difficulty: string; score: number; maxScore: number; durationSec: number }): Promise<FinishResult> {
  const ctx = await requirePlayableChild();
  if (!ctx) return { preview: true };
  const out = await recordGameSession({
    childId: ctx.child.id, classRoomId: ctx.room.id, userId: ctx.auth.userId,
    slug: String(input.slug), difficulty: String(input.difficulty), score: Number(input.score), maxScore: Number(input.maxScore), durationSec: Number(input.durationSec),
  });
  if (!out) return { error: true };
  revalidatePath("/world", "layout");
  return { preview: false, ...out };
}

/** "I did it!" for real-world / general missions from the teacher. */
export async function completeMissionAction(form: FormData) {
  const ctx = await requirePlayableChild();
  if (!ctx) return;
  const mission = await prisma.mission.findFirst({ where: { id: String(form.get("missionId")), classRoomId: ctx.room.id, type: { in: ["GENERAL", "REAL_WORLD"] } } });
  if (!mission) return;
  await completeMission(ctx.child.id, mission.id, ctx.room.id, ctx.auth.userId);
  await grantAchievements(ctx.child.id);
  revalidatePath("/world", "layout");
}

export async function hatchPetAction(name: string): Promise<boolean> {
  const ctx = await requirePlayableChild();
  if (!ctx) return false;
  const res = await hatchPet(ctx.child.id, String(name));
  if (res.ok) await grantAchievements(ctx.child.id);
  revalidatePath("/world", "layout");
  return res.ok;
}

export async function petActionAction(action: PetAction): Promise<{ leveledUp: boolean; gainedXp: number } | null> {
  if (!["feed", "play", "clean", "sleep"].includes(action)) return null;
  const ctx = await requirePlayableChild();
  if (!ctx) return null;
  const res = await petAct(ctx.child.id, action);
  if (res && res.gainedXp > 0) {
    await logActivity("PET_ACTION", { classRoomId: ctx.room.id, userId: ctx.auth.userId, childId: ctx.child.id, meta: { action } });
    await grantAchievements(ctx.child.id);
  }
  revalidatePath("/world/pet");
  return res;
}

export async function buyAccessoryAction(key: string) {
  const ctx = await requirePlayableChild();
  if (!ctx) return "preview" as const;
  const res = await buyAccessory(ctx.child.id, String(key));
  revalidatePath("/world", "layout");
  return res;
}

export async function toggleAccessoryAction(key: string) {
  const ctx = await requirePlayableChild();
  if (!ctx) return;
  await toggleAccessory(ctx.child.id, String(key));
  revalidatePath("/world/pet");
}

export async function setAchievementSharing(form: FormData) {
  const ctx = await requirePlayableChild();
  const awardId = form.get("awardId");
  const visibility = form.get("visibility");
  if (!ctx || typeof awardId !== "string" || (visibility !== "class" && visibility !== "private")) return;
  await prisma.childAchievement.updateMany({
    where: { id: awardId, childId: ctx.child.id, achievement: { isCertificate: false } },
    data: { sharedWithClass: visibility === "class" },
  });
  revalidatePath("/world/achievements");
  revalidatePath("/world/classroom");
}

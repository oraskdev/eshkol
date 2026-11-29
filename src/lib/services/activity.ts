import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type ActivityType =
  | "LOGIN"
  | "ONBOARDED"
  | "GAME_PLAYED"
  | "STORY_OPENED"
  | "MISSION_COMPLETED"
  | "PET_ACTION"
  | "PHOTO_UPLOADED";

export async function logActivity(
  type: ActivityType,
  data: { classRoomId?: string | null; userId?: string | null; childId?: string | null; meta?: Prisma.InputJsonValue },
) {
  await prisma.activityLog.create({
    data: { type, classRoomId: data.classRoomId ?? null, userId: data.userId ?? null, childId: data.childId ?? null, meta: data.meta },
  });
}

export async function audit(userId: string | null, action: string, target?: string, meta?: Prisma.InputJsonValue) {
  await prisma.auditLog.create({ data: { userId, action, target, meta } });
}

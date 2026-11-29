import "server-only";
import { cache } from "react";
import type { Auth } from "@/lib/auth/session";
import { getClassRoom, getSettings } from "@/lib/classroom";
import { TEACHER_CAPS, teacherCan, type TeacherCap } from "@/lib/teacher-permissions";

/** Edit permissions of the current staff member, resolved once per request. */
export const getTeacherCaps = cache(async (role: Auth["role"]): Promise<Record<TeacherCap, boolean>> => {
  const room = await getClassRoom();
  const settings = await getSettings(room.id);
  return Object.fromEntries(TEACHER_CAPS.map((c) => [c.key, teacherCan(role, settings, c.key)])) as Record<TeacherCap, boolean>;
});

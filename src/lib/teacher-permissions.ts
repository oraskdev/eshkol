import type { Role } from "@prisma/client";

/**
 * What the teacher may CHANGE. Viewing is always allowed; every ability to
 * edit is a switch owned by the super admin (Admin → מיתוג והגדרות).
 * Admins are never limited by these switches.
 */
export const TEACHER_CAPS = [
  { key: "badges", labelHe: "להעניק ״מילה טובה״ (הישג) לתלמיד/ה", defaultOn: true },
  { key: "missions", labelHe: "ליצור, לערוך ולמחוק משימות", defaultOn: false },
  { key: "announcements", labelHe: "לפרסם ולמחוק הודעות", defaultOn: false },
  { key: "celebrations", labelHe: "לתכנן ולמחוק חגיגות וימי הולדת", defaultOn: false },
  { key: "profile", labelHe: "לשנות את משפט הפתיחה והדמות שלה", defaultOn: false },
] as const;

export type TeacherCap = (typeof TEACHER_CAPS)[number]["key"];

export const capSettingKey = (cap: TeacherCap) => `teacher.${cap}`;

export function teacherCan(role: Role, settings: Record<string, string>, cap: TeacherCap): boolean {
  if (role === "ADMIN") return true;
  if (role !== "TEACHER") return false;
  const def = TEACHER_CAPS.find((c) => c.key === cap);
  if (!def) return false;
  const v = settings[capSettingKey(cap)];
  return v === undefined ? def.defaultOn : v === "on";
}

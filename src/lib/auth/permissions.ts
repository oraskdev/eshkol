import type { Role } from "@prisma/client";

/**
 * Pure role rules — kept free of Next.js imports so they can be unit tested.
 *
 * `activeRole` is the user's role, except that a parent session handed to the
 * child becomes CHILD_VIEW (parent/admin zones are locked until the grown-up
 * gate is passed).
 */
export type Zone = "world" | "parent" | "teacher" | "admin";

export function activeRoleOf(role: Role, childView: boolean): Role {
  return childView ? "CHILD_VIEW" : role;
}

export function canAccessZone(activeRole: Role, zone: Zone): boolean {
  switch (zone) {
    case "world":
      return true;
    case "parent":
      return activeRole === "PARENT" || activeRole === "ADMIN";
    case "teacher":
      return activeRole === "TEACHER" || activeRole === "ADMIN";
    case "admin":
      return activeRole === "ADMIN";
  }
}

export function homeFor(activeRole: Role): string {
  if (activeRole === "ADMIN") return "/admin";
  if (activeRole === "TEACHER") return "/teacher";
  return "/world";
}

/** The single rule behind parent isolation. */
export function canManageChild(
  actor: { role: Role; parentProfileId: string | null },
  child: { parentId: string | null },
): boolean {
  if (actor.role === "ADMIN") return true;
  if (actor.role !== "PARENT") return false;
  return !!actor.parentProfileId && actor.parentProfileId === child.parentId;
}

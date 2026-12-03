import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashToken, newToken } from "./tokens";
import { activeRoleOf, canAccessZone, homeFor, type Zone } from "./permissions";

export const SESSION_COOKIE = "eshkol_session";
const SESSION_DAYS = 30;

/** `childDevice` = the child's own phone/tablet: permanently in child mode, kept signed in for a year. */
export async function createSession(userId: string, childView = false, childDevice = false) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + (childDevice ? 365 : SESSION_DAYS) * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 200) ?? null;
  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId, childView: childView || childDevice, childDevice, expiresAt, userAgent: ua },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

export type Auth = {
  sessionId: string;
  userId: string;
  email: string;
  displayName: string;
  role: Role;
  isSuperAdmin: boolean;
  activeRole: Role;
  childView: boolean;
  childDevice: boolean;
  parentProfileId: string | null;
  teacherProfileId: string | null;
};

/** Resolved once per request. */
export const getAuth = cache(async (): Promise<Auth | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { parentProfile: true, teacherProfile: true } } },
  });
  if (!session || session.expiresAt < new Date() || session.user.disabled) return null;
  // Staff permissions are installation-wide until multi-school provisioning ships.
  // Fail closed if a restored or manually imported database violates the single-room model.
  const rooms = await prisma.classRoom.findMany({ take: 2, select: { id: true } });
  if (rooms.length !== 1) return null;
  const u = session.user;
  return {
    sessionId: session.id,
    userId: u.id,
    email: u.email,
    displayName: u.displayName,
    role: u.role,
    isSuperAdmin: u.isSuperAdmin && u.role === "ADMIN",
    activeRole: activeRoleOf(u.role, session.childView),
    childView: session.childView,
    childDevice: session.childDevice,
    parentProfileId: u.parentProfile?.id ?? null,
    teacherProfileId: u.teacherProfile?.id ?? null,
  };
});

export async function requireAuth(): Promise<Auth> {
  const auth = await getAuth();
  if (!auth) redirect("/login");
  return auth;
}

/** Route guard for a whole zone. Call from the zone's layout AND its actions. */
export async function requireZone(zone: Zone): Promise<Auth> {
  const auth = await requireAuth();
  if (!canAccessZone(auth.activeRole, zone)) redirect(homeFor(auth.activeRole));
  return auth;
}

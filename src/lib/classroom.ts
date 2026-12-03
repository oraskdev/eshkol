import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAuth, requireAuth, type Auth } from "@/lib/auth/session";

/** The (currently single) classroom. Multi-class: resolve by slug/host here. */
export const getClassRoom = cache(async () => {
  const room = await prisma.classRoom.findFirst({
    orderBy: { createdAt: "asc" },
    include: { heroChild: true, teachers: { where: { user: { role: { in: ["TEACHER", "ADMIN"] }, disabled: false } }, orderBy: { createdAt: "asc" }, take: 1 }, themes: { where: { isActive: true } } },
  });
  if (!room) throw new Error("No classroom found. Run `npm run db:seed` first.");
  return room;
});
export type ClassRoomFull = Awaited<ReturnType<typeof getClassRoom>>;

export type Brand = { appNameHe: string; appNameEn: string; slogan: string; className: string; schoolName: string; shirtColor: string; shirtLine1: string; shirtLine2: string };

const FALLBACK_BRAND: Brand = {
  appNameHe: "אשכול – א׳1", appNameEn: "ESHKOL A1", slogan: "כיתה אחת, עולם שלם של הרפתקאות.", className: "א׳1",
  schoolName: "", shirtColor: "#16161d", shirtLine1: "ממלכתי", shirtLine2: "אשכול",
};

/** Branding only — safe for public pages. Never throws (build / empty DB). */
export const getBrand = cache(async (): Promise<Brand> => {
  try {
    const r = await prisma.classRoom.findFirst({ orderBy: { createdAt: "asc" } });
    if (!r) return FALLBACK_BRAND;
    return { appNameHe: r.appNameHe, appNameEn: r.appNameEn, slogan: r.slogan, className: r.className, schoolName: r.schoolName, shirtColor: r.shirtColor, shirtLine1: r.shirtLine1, shirtLine2: r.shirtLine2 };
  } catch {
    return FALLBACK_BRAND;
  }
});

export const CHILD_COOKIE = "eshkol_child";

/** Children this account is the parent of. This IS the parent-isolation boundary. */
export async function ownChildren(auth: Auth) {
  if (!auth.parentProfileId) return [];
  return prisma.childProfile.findMany({ where: { parentId: auth.parentProfileId }, orderBy: { createdAt: "asc" } });
}

export type WorldContext = {
  auth: Auth;
  room: ClassRoomFull;
  child: Awaited<ReturnType<typeof ownChildren>>[number];
  /** Staff looking around without a child of their own: read-only. */
  preview: boolean;
};

/**
 * Resolves who is "playing". Parents always get their own child. Staff
 * without a linked child get a read-only preview of the class hero.
 */
export const getWorldContext = cache(async (): Promise<WorldContext> => {
  const auth = await requireAuth();
  const room = await getClassRoom();
  const mine = (await ownChildren(auth)).filter(child=>child.classRoomId===room.id);
  if (mine.length > 0) {
    const picked = (await cookies()).get(CHILD_COOKIE)?.value;
    const child = mine.find((c) => c.id === picked) ?? mine[0];
    if (child.onboardingStep < 5) redirect(onboardingPath(child.onboardingStep));
    return { auth, room, child, preview: false };
  }
  if (auth.role === "PARENT") redirect("/login?e=nochild");
  const fallback = (room.heroChild?.classRoomId===room.id ? room.heroChild : null) ?? (await prisma.childProfile.findFirst({ where: { classRoomId: room.id }, orderBy: { seatIndex: "asc" } }));
  if (!fallback) {
    // Nothing to preview yet: leave child mode first, or the staff zones would bounce straight back here.
    if (auth.childView && !auth.childDevice) await prisma.session.update({ where: { id: auth.sessionId }, data: { childView: false } });
    redirect(auth.role === "ADMIN" ? "/admin/students" : "/teacher");
  }
  return { auth, room, child: fallback, preview: true };
});

export function onboardingPath(step: number): string {
  if (step <= 1) return "/onboarding/consent";
  if (step === 2) return "/onboarding/photo";
  if (step === 3) return "/onboarding/profile";
  if (step === 4) return "/onboarding/done";
  return "/world";
}

/** For server actions inside the world: the child the caller may write to. */
export async function requirePlayableChild() {
  const ctx = await getWorldContext();
  return ctx.preview ? null : ctx;
}

export async function isLoggedIn() {
  return !!(await getAuth());
}

export function settingsMap(rows: { key: string; value: string }[]): Record<string, string> {
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function getSettings(classRoomId: string) {
  return settingsMap(await prisma.appSetting.findMany({ where: { classRoomId } }));
}

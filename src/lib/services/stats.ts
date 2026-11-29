import { prisma } from "@/lib/db";
import { daysUntilBirthday } from "@/lib/dates";

const DAY = 864e5;
export const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

export async function adminOverview(classRoomId: string) {
  const weekAgo = new Date(Date.now() - 7 * DAY);
  const dayAgo = new Date(Date.now() - DAY);
  const [invited, onboarded, photos, gamesWeek, storiesWeek, missionsDone, aiCalls, logins, activeToday, activeWeek, activeNow, pendingDeletions] =
    await Promise.all([
      prisma.childProfile.count({ where: { classRoomId } }),
      prisma.childProfile.count({ where: { classRoomId, parentId: { not: null } } }),
      prisma.childProfile.count({ where: { classRoomId, photos: { some: {} } } }),
      prisma.gameSession.count({ where: { child: { classRoomId }, createdAt: { gte: weekAgo } } }),
      prisma.storyView.count({ where: { child: { classRoomId }, createdAt: { gte: weekAgo } } }),
      prisma.missionCompletion.count({ where: { child: { classRoomId } } }),
      prisma.aIUsageLog.count({ where: { classRoomId } }),
      prisma.activityLog.count({ where: { type: "LOGIN" } }),
      prisma.user.count({ where: { lastSeenAt: { gte: dayAgo } } }),
      prisma.user.count({ where: { lastSeenAt: { gte: weekAgo } } }),
      prisma.user.findMany({ where: { lastSeenAt: { gte: new Date(Date.now() - ACTIVE_WINDOW_MS) } }, select: { id: true, displayName: true, role: true, lastSeenAt: true } }),
      prisma.deletionRequest.count({ where: { status: "PENDING" } }),
    ]);
  const activeChildren = await prisma.childProfile.count({ where: { classRoomId, lastActiveDate: { gte: weekAgo } } });
  return { invited, onboarded, photos, gamesWeek, storiesWeek, missionsDone, aiCalls, logins, activeToday, activeWeek, activeNow, activeChildren, pendingDeletions };
}

export async function upcomingBirthdays(classRoomId: string, withinDays = 30) {
  const kids = await prisma.childProfile.findMany({ where: { classRoomId, birthday: { not: null } }, select: { id: true, firstName: true, birthday: true } });
  return kids
    .map((k) => ({ id: k.id, firstName: k.firstName, birthday: k.birthday!, inDays: daysUntilBirthday(k.birthday!) }))
    .filter((k) => k.inDays <= withinDays)
    .sort((a, b) => a.inDays - b.inDays);
}

/** Per-game play counts for the last 7 days (admin analytics). */
export async function gamesBreakdown(classRoomId: string) {
  const rows = await prisma.gameSession.groupBy({
    by: ["gameSlug"],
    where: { child: { classRoomId }, createdAt: { gte: new Date(Date.now() - 7 * DAY) } },
    _count: true,
  });
  return rows.map((r) => ({ slug: r.gameSlug, count: r._count })).sort((a, b) => b.count - a.count);
}

/** Activity per day for the last 14 days. */
export async function dailyActivity(classRoomId: string) {
  const since = new Date(Date.now() - 14 * DAY);
  const rows = await prisma.$queryRaw<{ day: Date; type: string; n: bigint }[]>`
    SELECT date_trunc('day', "createdAt") AS day, type, count(*) AS n
    FROM "ActivityLog"
    WHERE "createdAt" >= ${since} AND ("classRoomId" = ${classRoomId} OR "classRoomId" IS NULL)
    GROUP BY 1, 2 ORDER BY 1`;
  return rows.map((r) => ({ day: r.day, type: r.type, n: Number(r.n) }));
}

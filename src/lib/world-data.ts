import "server-only";
import { prisma } from "@/lib/db";

export async function openMissions(classRoomId: string, childId: string) {
  const now = new Date();
  const missions = await prisma.mission.findMany({
    where: { classRoomId, isPublished: true, startsAt: { lte: now }, OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
    orderBy: { startsAt: "desc" },
    take: 6,
    include: { completions: { where: { childId }, select: { id: true } } },
  });
  return missions.map((m) => ({ ...m, done: m.completions.length > 0 }));
}

export async function visibleAnnouncements(classRoomId: string, audience: "CHILDREN" | "PARENTS") {
  const now = new Date();
  return prisma.announcement.findMany({
    where: { classRoomId, audience: { in: ["ALL", audience] }, publishedAt: { lte: now }, OR: [{ expiresAt: null }, { expiresAt: { gte: now } }] },
    orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
    take: 5,
  });
}

export { storyFilter } from "./world-data-core";

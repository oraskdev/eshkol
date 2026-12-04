import { classroomGame } from "@/lib/games/catalog-row";
import { prisma } from "@/lib/db";
import { ACHIEVEMENTS, earnedAchievementKeys, type ChildStats } from "@/lib/achievements";
import { clampScore, computeReward, isDifficulty } from "@/lib/games/rewards";
import { getGame } from "@/lib/games/registry";
import { addXp } from "@/lib/pet";
import { isBirthdayToday, israelDate, nextStreak } from "@/lib/dates";
import { logActivity } from "./activity";

export type NewBadge = { key: string; titleHe: string; emoji: string; isCertificate: boolean };

async function collectStats(childId: string): Promise<ChildStats> {
  const [child, logins, sessions, missionsDone, stories, pet, petActions] = await Promise.all([
    prisma.childProfile.findUniqueOrThrow({ where: { id: childId } }),
    prisma.activityLog.count({ where: { childId, type: { in: ["LOGIN", "ONBOARDED"] } } }),
    prisma.gameSession.groupBy({ by: ["gameSlug"], where: { childId }, _count: true, _max: { starsEarned: true } }),
    prisma.missionCompletion.count({ where: { childId } }),
    prisma.storyView.findMany({ where: { childId }, distinct: ["storyId"], select: { storyId: true } }),
    prisma.pet.findUnique({ where: { childId } }),
    prisma.petEvent.count({ where: { pet: { childId }, type: { in: ["feed", "play", "clean", "sleep"] } } }),
  ]);
  const bestStars: Record<string, number> = {};
  let gamesPlayed = 0;
  for (const s of sessions) {
    bestStars[s.gameSlug] = s._max.starsEarned ?? 0;
    gamesPlayed += s._count;
  }
  return {
    logins: Math.max(logins, child.onboardingStep >= 5 ? 1 : 0),
    gamesPlayed,
    distinctGames: sessions.length,
    missionsDone,
    storiesRead: stories.length,
    petHatched: !!pet?.hatched,
    petActions,
    streakDays: child.streakDays,
    isBirthdayToday: isBirthdayToday(child.birthday),
    bestStars,
    paintDone: (bestStars["paint"] ?? 0) > 0,
  };
}

/** Awards every automatic achievement the child now qualifies for. */
export async function grantAchievements(childId: string): Promise<NewBadge[]> {
  const stats = await collectStats(childId);
  const keys = earnedAchievementKeys(stats);
  if (keys.length === 0) return [];
  const [defs, have] = await Promise.all([
    prisma.achievement.findMany({ where: { key: { in: keys } } }),
    prisma.childAchievement.findMany({ where: { childId }, select: { achievementId: true } }),
  ]);
  const haveIds = new Set(have.map((h) => h.achievementId));
  const fresh = defs.filter((d) => !haveIds.has(d.id));
  if (fresh.length === 0) return [];
  await prisma.childAchievement.createMany({ data: fresh.map((d) => ({ childId, achievementId: d.id })), skipDuplicates: true });
  return fresh.map((d) => ({ key: d.key, titleHe: d.titleHe, emoji: d.emoji, isCertificate: d.isCertificate }));
}

/** Teacher/admin hands out a manual badge (e.g. "kind helper"). */
export async function awardManualAchievement(childId: string, key: string): Promise<boolean> {
  const def = ACHIEVEMENTS.find((a) => a.key === key && a.isManual);
  if (!def) return false;
  const row = await prisma.achievement.findUnique({ where: { key } });
  if (!row) return false;
  await prisma.childAchievement.upsert({
    where: { childId_achievementId: { childId, achievementId: row.id } },
    update: {},
    create: { childId, achievementId: row.id },
  });
  return true;
}

/** Marks the child as active today and keeps the (soft) streak. */
export async function touchChild(childId: string) {
  const child = await prisma.childProfile.findUniqueOrThrow({ where: { id: childId } });
  const today = israelDate();
  if (child.lastActiveDate && child.lastActiveDate.getTime() === today.getTime()) return;
  await prisma.childProfile.update({
    where: { id: childId },
    data: { lastActiveDate: today, streakDays: nextStreak(child.lastActiveDate, child.streakDays) },
  });
}

export type GameOutcome = { stars: number; coins: number; newBadges: NewBadge[]; missionsCompleted: string[]; petLeveledUp: boolean };

/**
 * Records a finished game round and pays out rewards. All inputs come from
 * the browser, so everything is validated/clamped here.
 */
export async function recordGameSession(input: {
  childId: string;
  classRoomId: string;
  userId: string;
  slug: string;
  difficulty: string;
  score: number;
  maxScore: number;
  durationSec: number;
}): Promise<GameOutcome | null> {
  const def = getGame(input.slug);
  if (!def || !def.playable || !isDifficulty(input.difficulty)) return null;
  const game = await classroomGame(def);
  if (!game || !game.isEnabled) return null;

  const { score, maxScore } = clampScore(input.score, input.maxScore);
  const reward = computeReward(input.difficulty, score, maxScore);
  const durationSec = Math.min(Math.max(Math.round(input.durationSec) || 0, 0), 3600);

  // Gentle anti-farming: rounds finished within a few seconds of the previous
  // one still count as played, but pay no coins.
  const last = await prisma.gameSession.findFirst({ where: { childId: input.childId }, orderBy: { createdAt: "desc" } });
  const tooFast = !!last && Date.now() - last.createdAt.getTime() < 8000;
  const coins = tooFast ? 0 : reward.coins;
  const stars = tooFast ? 0 : reward.stars;

  await prisma.$transaction([
    prisma.gameSession.create({
      data: { childId: input.childId, gameSlug: input.slug, difficulty: input.difficulty, score, maxScore, starsEarned: reward.stars, coinsEarned: coins, durationSec },
    }),
    prisma.childProfile.update({ where: { id: input.childId }, data: { stars: { increment: stars }, coins: { increment: coins } } }),
  ]);

  let petLeveledUp = false;
  const pet = await prisma.pet.findUnique({ where: { childId: input.childId } });
  if (pet?.hatched && !tooFast) {
    const next = addXp(pet.level, pet.xp, reward.petXp);
    petLeveledUp = next.leveledUp;
    await prisma.pet.update({ where: { id: pet.id }, data: { level: next.level, xp: next.xp } });
  }

  // Game missions complete automatically when their game is played.
  const missionsCompleted: string[] = [];
  const open = await prisma.mission.findMany({
    where: {
      classRoomId: input.classRoomId, isPublished: true, type: "GAME", gameSlug: input.slug,
      startsAt: { lte: new Date() }, OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }],
      completions: { none: { childId: input.childId } },
    },
  });
  for (const m of open) {
    if (await completeMission(input.childId, m.id, input.classRoomId, input.userId)) missionsCompleted.push(m.title);
  }

  await touchChild(input.childId);
  await logActivity("GAME_PLAYED", { classRoomId: input.classRoomId, userId: input.userId, childId: input.childId, meta: { slug: input.slug, stars: reward.stars } });
  const newBadges = await grantAchievements(input.childId);
  return { stars: reward.stars, coins, newBadges, missionsCompleted, petLeveledUp };
}

/** Completes a mission once and pays its reward. Returns false if not applicable. */
export async function completeMission(childId: string, missionId: string, classRoomId: string, userId: string | null): Promise<boolean> {
  const mission = await prisma.mission.findFirst({ where: { id: missionId, classRoomId, isPublished: true } });
  if (!mission) return false;
  try {
    await prisma.$transaction([
      prisma.missionCompletion.create({ data: { missionId, childId } }),
      prisma.childProfile.update({ where: { id: childId }, data: { stars: { increment: mission.rewardStars }, coins: { increment: mission.rewardCoins } } }),
    ]);
  } catch {
    return false; // already completed (unique constraint)
  }
  await logActivity("MISSION_COMPLETED", { classRoomId, userId, childId, meta: { missionId } });
  return true;
}

export async function recordStoryView(childId: string, storyId: string, classRoomId: string, userId: string) {
  // One view per story per hour is plenty for analytics.
  const recent = await prisma.storyView.findFirst({ where: { childId, storyId, createdAt: { gte: new Date(Date.now() - 36e5) } } });
  if (recent) return;
  await prisma.storyView.create({ data: { childId, storyId } });
  await logActivity("STORY_OPENED", { classRoomId, userId, childId, meta: { storyId } });
  const open = await prisma.mission.findMany({
    where: { classRoomId, isPublished: true, type: "STORY", completions: { none: { childId } }, startsAt: { lte: new Date() }, OR: [{ endsAt: null }, { endsAt: { gte: new Date() } }] },
  });
  for (const m of open) await completeMission(childId, m.id, classRoomId, userId);
  await touchChild(childId);
}

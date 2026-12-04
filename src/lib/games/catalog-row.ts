import { prisma } from "@/lib/db";
import { GAMES, type GameDef } from "./registry";

/** Newly shipped games are available until an administrator explicitly disables them. */
export async function classroomGame(definition: GameDef) {
  const where = { slug: definition.slug };
  const stored = await prisma.game.findUnique({ where });
  if (stored) return stored;
  await prisma.game.createMany({
    data: [{
      ...where,
      titleHe: definition.titleHe,
      emoji: definition.emoji,
      zone: definition.zone,
      isPlayable: definition.playable,
      sortOrder: GAMES.findIndex(game => game.slug === definition.slug),
    }],
    skipDuplicates: true,
  });
  return prisma.game.findUniqueOrThrow({ where });
}

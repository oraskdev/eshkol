import { puzzleIndex } from "./puzzle-index";
import { arcadeIndex, ARCADE_SLUGS } from "./arcade-index";

/** Every public /games/<slug> page: the step puzzles followed by the arcade-only games. */
export const gameIndex = [...puzzleIndex, ...arcadeIndex] as const;
export type GameEntry = (typeof gameIndex)[number];
export const gameEntry = (slug: string): GameEntry | undefined => gameIndex.find((g) => g[0] === slug);
export const isArcadeGame = (slug: string) => ARCADE_SLUGS.has(slug);
/** True for pages that also keep the original step-by-step puzzle. */
export const hasStepPuzzle = (slug: string) => puzzleIndex.some((p) => p[0] === slug);

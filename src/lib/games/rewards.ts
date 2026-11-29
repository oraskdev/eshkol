import type { Difficulty } from "./types";

export type Reward = { stars: 1 | 2 | 3; coins: number; petXp: number };

const COIN_MULTIPLIER: Record<Difficulty, number> = { easy: 1, medium: 1.5, hard: 2 };

export function isDifficulty(v: unknown): v is Difficulty {
  return v === "easy" || v === "medium" || v === "hard";
}

/** Scores come from the browser — never trust them beyond the 0..max range. */
export function clampScore(score: number, maxScore: number): { score: number; maxScore: number } {
  const max = Number.isFinite(maxScore) ? Math.min(Math.max(Math.round(maxScore), 1), 1000) : 1;
  const s = Number.isFinite(score) ? Math.min(Math.max(Math.round(score), 0), max) : 0;
  return { score: s, maxScore: max };
}

/**
 * Positive reinforcement only: finishing a game always earns at least one
 * star. Nobody ever "fails".
 */
export function computeReward(difficulty: Difficulty, rawScore: number, rawMax: number): Reward {
  const { score, maxScore } = clampScore(rawScore, rawMax);
  const ratio = score / maxScore;
  const stars: 1 | 2 | 3 = ratio >= 0.85 ? 3 : ratio >= 0.5 ? 2 : 1;
  const coins = Math.round(stars * 5 * COIN_MULTIPLIER[difficulty]);
  return { stars, coins, petXp: stars * 4 };
}

/** Gentle screen-time awareness: after this many minutes we suggest a break. */
export const BREAK_SUGGESTION_MINUTES = 20;

// Pure scoring rules shared by every arcade game. No React, no browser APIs: unit tested directly.

export type Run = {
  score: number;
  combo: number;
  bestCombo: number;
  hits: number;
  mistakes: number;
  lives: number;
  round: number;
};

export const newRun = (lives: number): Run => ({
  score: 0,
  combo: 0,
  bestCombo: 0,
  hits: 0,
  mistakes: 0,
  lives,
  round: 0,
});

/** Streaks pay more: ×2 from four correct answers in a row, ×3 from eight. */
export const multiplier = (combo: number) => (combo >= 8 ? 3 : combo >= 4 ? 2 : 1);

export function applyHit(run: Run, points: number): { run: Run; gained: number } {
  const combo = run.combo + 1;
  const gained = Math.max(0, Math.round(points)) * multiplier(combo);
  return {
    gained,
    run: { ...run, combo, bestCombo: Math.max(run.bestCombo, combo), hits: run.hits + 1, score: run.score + gained },
  };
}

/** A mistake breaks the streak. With lives enabled (maxLives > 0) it also costs one. */
export function applyMiss(run: Run, maxLives: number): Run {
  return { ...run, combo: 0, mistakes: run.mistakes + 1, lives: maxLives > 0 ? Math.max(0, run.lives - 1) : run.lives };
}

export const applyRound = (run: Run): Run => ({ ...run, round: run.round + 1 });

export const isOutOfLives = (run: Run, maxLives: number) => maxLives > 0 && run.lives <= 0;

/**
 * Seconds left on the clock turn into points, but only for a cleared level. Two points a second,
 * at most 120, so speed is a bonus on top of the points earned by playing well, not most of the score.
 */
export const timeBonus = (secondsLeft: number | undefined, won: boolean) =>
  won && secondsLeft && secondsLeft > 0 ? Math.min(120, Math.round(secondsLeft) * 2) : 0;

export type StarInput = { won: boolean; mistakes: number; rounds: number; level: number; secondsLeft?: number };

/** Default rating: a clean run is 3 stars, up to two slips is 2, any other win is 1. */
export function defaultStars({ won, mistakes }: StarInput): 0 | 1 | 2 | 3 {
  if (!won) return 0;
  return mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
}

export const bestKey = (slug: string, level: number) => "kita-arcade-best:" + slug + ":" + level;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

/** Reads a stored best score. Private windows and blocked storage simply return 0. */
export function readBest(storage: () => StorageLike | undefined, slug: string, level: number): number {
  try {
    const v = Number(storage()?.getItem(bestKey(slug, level)));
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

/** Saves the score when it beats the stored best and says whether it did. */
export function saveBest(storage: () => StorageLike | undefined, slug: string, level: number, score: number): boolean {
  const old = readBest(storage, slug, level);
  if (score <= old) return false;
  try {
    storage()?.setItem(bestKey(slug, level), String(Math.floor(score)));
  } catch {
    // Storage can be full or disabled; the result screen still shows the score.
  }
  return true;
}

export const SOUND_KEY = "kita-arcade-sound";

/** Sound is on unless the player muted it before. It only starts after the first tap on "start". */
export function readSoundOn(storage: () => StorageLike | undefined): boolean {
  try {
    return storage()?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

export function saveSoundOn(storage: () => StorageLike | undefined, on: boolean) {
  try {
    storage()?.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // Ignore: the toggle still works for this visit.
  }
}

/** Formats seconds as m:ss with Western digits, which Hebrew readers use for clocks. */
export const clock = (seconds: number) => {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
};

/** One mistake costs one heart: a second miss inside this window (a double tap, a repeated confirm) is ignored. */
export const MISS_GAP_MS = 900;

/** The sentence shown when the last heart is lost: the game's own explanation, then why the run ended. */
export const lostText = (text?: string) => {
  const why = (text ?? "").replace(/\s*נסו שוב[.!]?\s*$/, "").replace(/[.!?]?\s*$/, "");
  return why ? why + ". נגמרו הלבבות." : "נגמרו הלבבות. נסו שוב!";
};

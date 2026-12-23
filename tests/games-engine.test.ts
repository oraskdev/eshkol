import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  applyHit, applyMiss, applyRound, bestKey, clock, defaultStars, isOutOfLives, multiplier, newRun,
  readBest, readSoundOn, saveBest, saveSoundOn, timeBonus, lostText, MISS_GAP_MS,
} from "../src/components/games/engine/core";
import { seeded, nearMisses, shuffle } from "../src/lib/games/rng";
import { arcadeIndex, ARCADE_SLUGS, REBUILT_GAMES } from "../src/lib/learning/arcade-index";
import { gameIndex, gameEntry, hasStepPuzzle } from "../src/lib/learning/game-index";
import { puzzleIndex } from "../src/lib/learning/puzzle-index";
import { publicGames } from "../src/lib/learning/public-games";
import { PUBLIC_PATHS } from "../src/lib/public-site";

function memoryStorage(fail = false) {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => { if (fail) throw new Error("blocked"); return data.get(k) ?? null; },
    setItem: (k: string, v: string) => { if (fail) throw new Error("blocked"); data.set(k, v); },
  };
}

describe("arcade engine scoring", () => {
  it("rewards streaks with a multiplier and resets it on a mistake", () => {
    let run = newRun(3);
    for (let i = 0; i < 3; i++) run = applyHit(run, 10).run;
    expect(run.score).toBe(30);
    const fourth = applyHit(run, 10);
    expect(fourth.gained).toBe(20);
    expect(multiplier(8)).toBe(3);
    run = applyMiss(fourth.run, 3);
    expect(run).toMatchObject({ combo: 0, lives: 2, mistakes: 1, bestCombo: 4 });
  });

  it("only takes lives in games that have them and ends at zero", () => {
    expect(applyMiss(newRun(0), 0).lives).toBe(0);
    expect(isOutOfLives(applyMiss(newRun(0), 0), 0)).toBe(false);
    let run = newRun(2);
    run = applyMiss(applyMiss(applyMiss(run, 2), 2), 2);
    expect(run.lives).toBe(0);
    expect(isOutOfLives(run, 2)).toBe(true);
    expect(applyRound(run).round).toBe(1);
  });

  it("rates stars and time bonus only for a cleared level", () => {
    expect(defaultStars({ won: true, mistakes: 0, rounds: 5, level: 0 })).toBe(3);
    expect(defaultStars({ won: true, mistakes: 2, rounds: 5, level: 0 })).toBe(2);
    expect(defaultStars({ won: true, mistakes: 3, rounds: 5, level: 0 })).toBe(1);
    expect(defaultStars({ won: false, mistakes: 0, rounds: 5, level: 0 })).toBe(0);
    expect(timeBonus(12.4, true)).toBe(24);
    expect(timeBonus(500, true)).toBe(120); // capped: speed never outweighs the points for playing well
    expect(timeBonus(12, false)).toBe(0);
    expect(clock(65)).toBe("1:05");
  });

  it("ends a lost run with the game's explanation and counts a repeated tap as one mistake", () => {
    expect(lostText()).toBe("נגמרו הלבבות. נסו שוב!");
    expect(lostText("לא מספיק: נשארו 2 מושבים ריקים. נסו שוב.")).toBe("לא מספיק: נשארו 2 מושבים ריקים. נגמרו הלבבות.");
    expect(lostText("זה ריבוע")).toBe("זה ריבוע. נגמרו הלבבות.");
    expect(MISS_GAP_MS).toBeGreaterThanOrEqual(600); // longer than a double tap
    expect(MISS_GAP_MS).toBeLessThanOrEqual(1200); // short enough that blind tapping still loses
  });

  it("keeps best scores and the sound choice in storage, and survives blocked storage", () => {
    const s = memoryStorage();
    expect(readBest(() => s, "maze", 1)).toBe(0);
    expect(saveBest(() => s, "maze", 1, 120)).toBe(true);
    expect(saveBest(() => s, "maze", 1, 90)).toBe(false);
    expect(readBest(() => s, "maze", 1)).toBe(120);
    expect(s.getItem(bestKey("maze", 1))).toBe("120");
    expect(readSoundOn(() => s)).toBe(true); // on by default
    saveSoundOn(() => s, false);
    expect(readSoundOn(() => s)).toBe(false); // a mute is remembered
    saveSoundOn(() => s, true);
    expect(readSoundOn(() => s)).toBe(true);
    const blocked = memoryStorage(true);
    expect(readBest(() => blocked, "maze", 0)).toBe(0);
    expect(() => saveBest(() => blocked, "maze", 0, 10)).not.toThrow();
    expect(readSoundOn(() => blocked)).toBe(true);
    expect(readBest(() => undefined, "maze", 0)).toBe(0);
  });

  it("generates repeatable random data from a seed", () => {
    const a = seeded(7), b = seeded(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(shuffle(seeded(1), [1, 2, 3, 4, 5]).sort()).toEqual([1, 2, 3, 4, 5]);
    const misses = nearMisses(seeded(3), 10, 3, 2, 0);
    expect(new Set(misses).size).toBe(3);
    expect(misses).not.toContain(10);
  });
});

describe("arcade game inventory", () => {
  it("adds at least ten new games and rebuilds eight existing ones without changing their URLs", () => {
    expect(arcadeIndex.length).toBeGreaterThanOrEqual(10);
    expect(REBUILT_GAMES.length).toBeGreaterThanOrEqual(8);
    for (const slug of REBUILT_GAMES) expect(hasStepPuzzle(slug)).toBe(true);
    for (const [slug] of arcadeIndex) expect(hasStepPuzzle(slug)).toBe(false);
    const slugs = gameIndex.map(([s]) => s);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.slice(0, puzzleIndex.length)).toEqual(puzzleIndex.map(([s]) => s));
    expect(publicGames.length).toBe(gameIndex.length + 2);
  });

  it("lists every arcade game in the sitemap paths and has a component for each", () => {
    const source = readFileSync("src/components/games/ArcadeGame.tsx", "utf8");
    for (const slug of ARCADE_SLUGS) {
      expect(gameEntry(slug)).toBeTruthy();
      expect(PUBLIC_PATHS).toContain("/games/" + slug);
      expect(source).toContain('import("./games/' + slug + '")');
      const game = readFileSync("src/components/games/games/" + slug + ".tsx", "utf8");
      expect(game).toContain('slug: "' + slug + '"');
    }
  });

  it("gives each new game a descriptive Hebrew title and description", () => {
    for (const [slug, title, description, subject] of arcadeIndex) {
      expect(slug).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
      expect(title).toMatch(/[א-ת]/);
      expect(description.length).toBeGreaterThan(80);
      expect(subject).toMatch(/[א-ת]/);
    }
  });
});

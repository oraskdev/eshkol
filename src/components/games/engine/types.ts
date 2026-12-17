import type { ComponentType } from "react";
import type { Sfx } from "./sound";
import type { StarInput } from "./core";

export type LevelInfo = {
  /** Short label on the level button, e.g. "קל". */
  name: string;
  /** One line about what changes at this level. */
  hint: string;
};

/** Everything a game can do while it is being played. The object is stable between renders. */
export type GameApi = {
  /** Difficulty chosen on the title screen, starting at 0. */
  level: number;
  /** Completed rounds so far and how many clear the level. */
  round: number;
  rounds: number;
  paused: boolean;
  reducedMotion: boolean;
  /** A correct action: adds points (with the streak multiplier) and shows a "+points" popup at x,y (0–100 % of the stage). */
  hit(points?: number, at?: { x: number; y: number }): void;
  /** A mistake: breaks the streak, costs a life when the game has lives, shakes the stage. */
  miss(message?: string): void;
  /** Finishes one round. The last round clears the level. */
  roundDone(message?: string): void;
  /** Ends the level early, e.g. when a rival reaches the finish first. */
  end(won: boolean, message?: string): void;
  /** Polite screen reader announcement. */
  announce(text: string): void;
  sfx(name: Sfx): void;
};

export type PlayProps = { api: GameApi };

export type GameDef = {
  slug: string;
  /** Name on the title screen. */
  title: string;
  /** Hebrew instructions in one or two short sentences. */
  howTo: string;
  /** How to control the game with touch, mouse and keyboard. */
  controls: string;
  /** At least three difficulty levels. */
  levels: [LevelInfo, LevelInfo, LevelInfo, ...LevelInfo[]];
  /** Lives per attempt; 0 means mistakes only lower the star rating. */
  lives: number;
  rounds: (level: number) => number;
  /** Optional clock for the whole level, in seconds. When it runs out the level is lost. */
  seconds?: (level: number) => number | undefined;
  /** Optional custom star rating; the default rewards few mistakes. */
  stars?: (s: StarInput) => 0 | 1 | 2 | 3;
  /** Two colours for the stage background. */
  theme: [string, string];
  /** Word for one round in the HUD, e.g. "אוטובוס". */
  roundLabel?: string;
  Play: ComponentType<PlayProps>;
};

/** Helper that keeps the literal types when declaring a game. */
export const defineGame = (def: GameDef) => def;

import type { ComponentType } from "react";
import type { GameProps } from "@/lib/games/types";

/** Each game is its own lazily loaded chunk — nothing loads until it is played. */
export const GAME_LOADERS: Record<string, () => Promise<{ default: ComponentType<GameProps> }>> = {
  racing: () => import("./racing"),
  penalty: () => import("./penalty"),
  "treasure-hunt": () => import("./treasure-hunt"),
  memory: () => import("./memory"),
  "letter-catcher": () => import("./letter-catcher"),
  "math-monsters": () => import("./math-monsters"),
  maze: () => import("./maze"),
  paint: () => import("./paint"),
  "pirate-count": () => import("./pirate-count"),
  "map-puzzle": () => import("./map-puzzle"),
  "pit-stop": () => import("./pit-stop"),
  "traffic-lights": () => import("./traffic-lights"),
  "dino-eggs": () => import("./dino-eggs"),
  "fossil-dig": () => import("./fossil-dig"),
  "word-rocket": () => import("./word-rocket"),
  "planet-sort": () => import("./planet-sort"),
  "bubble-pop": () => import("./bubble-pop"),
  "fish-patterns": () => import("./fish-patterns"),
  "cake-maker": () => import("./cake-maker"),
  "candy-shop": () => import("./candy-shop"),
  "basket-shots": () => import("./basket-shots"),
  "relay-race": () => import("./relay-race"),
  "balloon-letters": () => import("./balloon-letters"),
  "carousel-rhymes": () => import("./carousel-rhymes"),
  "music-maker": () => import("./music-maker"),
};

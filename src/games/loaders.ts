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
};

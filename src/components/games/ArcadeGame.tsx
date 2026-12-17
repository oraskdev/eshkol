"use client";
import dynamic from "next/dynamic";
import { createContext, useContext, type ComponentType } from "react";
import { GameShell } from "./engine/GameShell";
import type { GameDef } from "./engine/types";
import "./engine/arcade.css";

const TitleContext = createContext("");

function Loading({ title }: { title: string }) {
  return (
    <section className="arcade" dir="rtl" aria-label={"משחק: " + title} aria-busy="true">
      <div className="arcade-panel">
        <h2 className="arcade-title">{title}</h2>
        <p className="arcade-how">טוענים את המשחק…</p>
      </div>
    </section>
  );
}

function LoadingFromContext() {
  return <Loading title={useContext(TitleContext)} />;
}

// Each game is its own chunk, loaded only on its page and only in the browser.
const wrap = (load: () => Promise<{ default: GameDef }>) =>
  dynamic<{ title: string }>(
    () => load().then((m) => {
      const Game = () => <GameShell def={m.default} />;
      return Game;
    }),
    { ssr: false, loading: LoadingFromContext },
  );

const GAMES: Record<string, ComponentType<{ title: string }>> = {
  "ten-bus": wrap(() => import("./games/ten-bus")),
  "garden-memory-pairs": wrap(() => import("./games/garden-memory-pairs")),
  "lights-out": wrap(() => import("./games/lights-out")),
  "sliding-tiles": wrap(() => import("./games/sliding-tiles")),
  maze: wrap(() => import("./games/maze")),
  hanoi: wrap(() => import("./games/hanoi")),
  "binary-lock": wrap(() => import("./games/binary-lock")),
  "coordinate-hunt": wrap(() => import("./games/coordinate-hunt")),
  "balloon-count-pop": wrap(() => import("./games/balloon-count-pop")),
  "shape-catch": wrap(() => import("./games/shape-catch")),
  "number-bond-catch": wrap(() => import("./games/number-bond-catch")),
  "addition-race": wrap(() => import("./games/addition-race")),
  "times-table-meteors": wrap(() => import("./games/times-table-meteors")),
  "fraction-pizza-shop": wrap(() => import("./games/fraction-pizza-shop")),
  "hebrew-letter-rain": wrap(() => import("./games/hebrew-letter-rain")),
  "hebrew-word-builder": wrap(() => import("./games/hebrew-word-builder")),
  "israel-map-quest": wrap(() => import("./games/israel-map-quest")),
  "science-sorting-belt": wrap(() => import("./games/science-sorting-belt")),
  "pattern-train": wrap(() => import("./games/pattern-train")),
  // new in phase 2
  "color-size-sort": wrap(() => import("./games/color-size-sort")),
  "what-comes-next": wrap(() => import("./games/what-comes-next")),
  "clock-time-rush": wrap(() => import("./games/clock-time-rush")),
  "shekel-shop": wrap(() => import("./games/shekel-shop")),
  "place-value-factory": wrap(() => import("./games/place-value-factory")),
  "measure-estimate": wrap(() => import("./games/measure-estimate")),
  "remainder-share": wrap(() => import("./games/remainder-share")),
  "angle-arm": wrap(() => import("./games/angle-arm")),
  "decimal-rocket-landing": wrap(() => import("./games/decimal-rocket-landing")),
  "percent-sale-dash": wrap(() => import("./games/percent-sale-dash")),
  "elevator-negatives": wrap(() => import("./games/elevator-negatives")),
  "equation-balance": wrap(() => import("./games/equation-balance")),
  "line-laser": wrap(() => import("./games/line-laser")),
  "english-picture-words": wrap(() => import("./games/english-picture-words")),
  "hebrew-plural-sort": wrap(() => import("./games/hebrew-plural-sort")),
  "food-chain-builder": wrap(() => import("./games/food-chain-builder")),
  "world-continents-quest": wrap(() => import("./games/world-continents-quest")),
  // rebuilt in phase 2
  "river-crossing": wrap(() => import("./games/river-crossing")),
  "water-jugs": wrap(() => import("./games/water-jugs")),
  queens: wrap(() => import("./games/queens")),
  "peg-jump": wrap(() => import("./games/peg-jump")),
  "knight-path": wrap(() => import("./games/knight-path")),
  "path-sum": wrap(() => import("./games/path-sum")),
  "balance-scale": wrap(() => import("./games/balance-scale")),
  "change-maker": wrap(() => import("./games/change-maker")),
  euclid: wrap(() => import("./games/euclid")),
  "target-machine": wrap(() => import("./games/target-machine")),
  "sort-network": wrap(() => import("./games/sort-network")),
  bridge: wrap(() => import("./games/bridge")),
  "robot-program": wrap(() => import("./games/robot-program")),
  "turtle-polygon": wrap(() => import("./games/turtle-polygon")),
  "fraction-fill": wrap(() => import("./games/fraction-fill")),
  "interval-cover": wrap(() => import("./games/interval-cover")),
  "color-map": wrap(() => import("./games/color-map")),
  "topological-order": wrap(() => import("./games/topological-order")),
  "number-bisection": wrap(() => import("./games/number-bisection")),
  "parity-nim": wrap(() => import("./games/parity-nim")),
  "word-chain": wrap(() => import("./games/word-chain")),
  "logic-code": wrap(() => import("./games/logic-code")),
};

export const ARCADE_COMPONENT_SLUGS = Object.keys(GAMES);

export function ArcadeGame({ slug, title }: { slug: string; title: string }) {
  const Game = GAMES[slug];
  if (!Game) return null;
  return (
    <div className="arcade-host">
      <TitleContext.Provider value={title}>
        <Game title={title} />
      </TitleContext.Provider>
      <noscript><p>המשחק דורש JavaScript בדפדפן.</p></noscript>
    </div>
  );
}

export { Loading as ArcadeLoading };

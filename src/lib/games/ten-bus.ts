import { int, shuffle, type Rng } from "./rng";

export const BUS_SEATS = 10;

export type BusRound = {
  /** Passengers already sitting when the bus arrives. */
  seated: number;
  /** Groups waiting at the stop. */
  groups: number[];
  /** How many groups must board together: 1, or 2 at the hardest level. */
  pick: 1 | 2;
};

/**
 * Easy: 5–9 already seated, pick one group. Medium: 1–9 seated, pick one group.
 * Hard: 2–8 seated, two groups must board together and no single group fits by itself.
 */
export function busRound(level: number, rng: Rng): BusRound {
  if (level >= 2) {
    const seated = int(rng, 2, 7);
    const need = BUS_SEATS - seated;
    const a = int(rng, 1, need - 1);
    const b = need - a;
    const list = [a, b];
    let guard = 0;
    while (list.length < 4 && guard++ < 200) {
      const g = int(rng, 1, 7);
      if (g === need) continue; // no single group may fill the bus alone
      list.push(g);
    }
    return { seated, groups: shuffle(rng, list), pick: 2 };
  }
  const seated = level === 0 ? int(rng, 5, 9) : int(rng, 1, 9);
  const need = BUS_SEATS - seated;
  const others = new Set<number>();
  let guard = 0;
  while (others.size < 2 && guard++ < 200) {
    const g = int(rng, 1, level === 0 ? 5 : 9);
    if (g !== need) others.add(g);
  }
  return { seated, groups: shuffle(rng, [need, ...others]), pick: 1 };
}

export type BusCheck = "full" | "under" | "over";

/** Checks the chosen groups against the empty seats. */
export function checkBus(seated: number, chosen: number[]): BusCheck {
  const total = seated + chosen.reduce((s, g) => s + g, 0);
  return total === BUS_SEATS ? "full" : total < BUS_SEATS ? "under" : "over";
}

/** Indexes of every choice that fills the bus exactly (used by tests and hints). */
export function busSolutions(r: BusRound): number[][] {
  const out: number[][] = [];
  if (r.pick === 1) r.groups.forEach((g, i) => checkBus(r.seated, [g]) === "full" && out.push([i]));
  else
    for (let i = 0; i < r.groups.length; i++)
      for (let j = i + 1; j < r.groups.length; j++)
        if (checkBus(r.seated, [r.groups[i], r.groups[j]]) === "full") out.push([i, j]);
  return out;
}

/** Seconds to load each bus. */
export const busSeconds = (level: number) => [14, 10, 16][Math.min(level, 2)];

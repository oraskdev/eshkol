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

/** How many can already be sitting at each level. */
export const seatedRange = (level: number): [number, number] => (level >= 2 ? [2, 7] : level === 0 ? [5, 9] : [1, 9]);

/**
 * Easy: 5–9 already seated, pick one group. Medium: 1–9 seated, pick one group.
 * Hard: 2–7 seated, two groups must board together, no single group fits by itself and the four groups are all different.
 * `seated` fixes how many already sit (used to deal a run without repeats).
 */
export function busRound(level: number, rng: Rng, seated = int(rng, ...seatedRange(level))): BusRound {
  const need = BUS_SEATS - seated;
  if (level >= 2) {
    // Two different groups that fill the bus together (need is at least 3, so 1 and need − 1 always differ).
    let a = int(rng, 1, need - 1);
    if (a * 2 === need) a -= 1;
    const list = new Set<number>([a, need - a]);
    let guard = 0;
    while (list.size < 4 && guard++ < 400) {
      const g = int(rng, 1, 7);
      if (g !== need) list.add(g); // no single group may fill the bus alone
    }
    return { seated, groups: shuffle(rng, [...list]), pick: 2 };
  }
  const others = new Set<number>();
  let guard = 0;
  while (others.size < 2 && guard++ < 200) {
    const g = int(rng, 1, level === 0 ? 5 : 9);
    if (g !== need) others.add(g);
  }
  return { seated, groups: shuffle(rng, [need, ...others]), pick: 1 };
}
/**
 * The buses of one run. The number already seated does not repeat until every number of the level
 * was used, and never twice in a row.
 */
export function busRun(level: number, rng: Rng, count: number): BusRound[] {
  const [lo, hi] = seatedRange(level);
  const all = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const order: number[] = [];
  while (order.length < count) {
    let bag = shuffle(rng, all);
    if (order.length && bag[0] === order[order.length - 1]) bag = [...bag.slice(1), bag[0]];
    order.push(...bag);
  }
  return order.slice(0, count).map((seated) => busRound(level, rng, seated));
}
/** The number fact a full bus shows, e.g. "6 ועוד 4 הם 10". */
export const busFact = (seated: number, boarded: number[]) => [seated, ...boarded].join(" ועוד ") + " הם " + BUS_SEATS;

/** Hebrew counts with the right singular: "ארנב אחד", "3 ארנבים". */
export const rabbitsText = (n: number) => (n === 1 ? "ארנב אחד" : n + " ארנבים");
/** What went wrong with a choice that does not fill the bus, with singular and plural forms. */
export function busWhy(result: "under" | "over", n: number): string {
  if (result === "under") return "לא מספיק: " + (n === 1 ? "נשאר מושב ריק אחד" : "נשארו " + n + " מושבים ריקים") + ". נסו שוב.";
  return "יותר מדי: " + (n === 1 ? "ארנב אחד נשאר בחוץ" : n + " ארנבים נשארו בחוץ") + ". נסו שוב.";
}
/** The note under a bus that is too full. */
export const leftOutText = (n: number) => (n === 1 ? "אחד לא נכנס!" : n + " לא נכנסו!");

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

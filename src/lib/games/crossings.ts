// Crossing and measuring puzzles: river crossing, bridge and torch, water jugs.
// Pure functions only, so every generated board can be checked for a solution in tests.
import { int, pick, shuffle, type Rng } from "./rng";

/* ───────────── River crossing ───────────── */

export type CritterId = "wolf" | "goat" | "cabbage" | "fox" | "hen" | "seeds" | "cat" | "mouse" | "cheese" | "dog";

export const CRITTER_NAMES: Record<CritterId, string> = {
  wolf: "זאב", goat: "עז", cabbage: "כרוב", fox: "שועל", hen: "תרנגולת",
  seeds: "גרעינים", cat: "חתול", mouse: "עכבר", cheese: "גבינה", dog: "כלב",
};

/** Who must not be left alone with whom, and the sentence shown when it happens. */
export const DANGERS: { a: CritterId; b: CritterId; text: string }[] = [
  { a: "wolf", b: "goat", text: "הזאב יטרוף את העז" },
  { a: "wolf", b: "hen", text: "הזאב יטרוף את התרנגולת" },
  { a: "goat", b: "cabbage", text: "העז תאכל את הכרוב" },
  { a: "fox", b: "hen", text: "השועל יטרוף את התרנגולת" },
  { a: "fox", b: "mouse", text: "השועל יטרוף את העכבר" },
  { a: "hen", b: "seeds", text: "התרנגולת תאכל את הגרעינים" },
  { a: "cat", b: "mouse", text: "החתול יתפוס את העכבר" },
  { a: "mouse", b: "cheese", text: "העכבר יאכל את הגבינה" },
  { a: "dog", b: "cat", text: "הכלב ירדוף אחרי החתול" },
];

export type River = {
  cast: CritterId[];
  /** Pairs of cast indexes that must not stay on a bank without the farmer. */
  dangers: [number, number][];
  /** Passengers that fit in the boat besides the farmer. */
  seats: number;
  par: number;
};

/** State: bit i is the side of critter i (0 = start bank), bit n is the farmer and boat. */
export type RiverState = number;

export const riverSide = (s: RiverState, i: number) => (s >> i) & 1;
export const boatSide = (s: RiverState, n: number) => (s >> n) & 1;

/** The danger left behind on a bank without the farmer, or null when everyone is safe. */
export function riverDanger(r: River, s: RiverState): [number, number] | null {
  const n = r.cast.length;
  const farmer = boatSide(s, n);
  for (const [a, b] of r.dangers) {
    const side = riverSide(s, a);
    if (side === riverSide(s, b) && side !== farmer) return [a, b];
  }
  return null;
}

/** Sail with the given passengers. Returns the new state, or null if they are not on the boat's bank or too many. */
export function riverSail(r: River, s: RiverState, riders: number[]): RiverState | null {
  const n = r.cast.length;
  if (riders.length > r.seats) return null;
  const side = boatSide(s, n);
  if (riders.some((i) => riverSide(s, i) !== side)) return null;
  let next = s ^ (1 << n);
  for (const i of riders) next ^= 1 << i;
  return next;
}

export const riverDone = (r: River, s: RiverState) => s === (1 << (r.cast.length + 1)) - 1;

function subsets(items: number[], max: number): number[][] {
  const out: number[][] = [[]];
  for (const i of items) for (const sub of out.slice()) if (sub.length < max) out.push([...sub, i]);
  return out;
}

/** Fewest crossings from the start, or -1 when the puzzle cannot be solved. */
export function riverPar(r: River): number {
  const n = r.cast.length;
  const goal = (1 << (n + 1)) - 1;
  const dist = new Map<number, number>([[0, 0]]);
  const queue = [0];
  for (let q = 0; q < queue.length; q++) {
    const s = queue[q];
    if (s === goal) return dist.get(s)!;
    const side = boatSide(s, n);
    const here = r.cast.map((_, i) => i).filter((i) => riverSide(s, i) === side);
    for (const riders of subsets(here, r.seats)) {
      const t = riverSail(r, s, riders)!;
      if (dist.has(t) || riverDanger(r, t)) continue;
      dist.set(t, dist.get(s)! + 1);
      queue.push(t);
    }
  }
  return -1;
}

const ALL_CRITTERS = Object.keys(CRITTER_NAMES) as CritterId[];
const CHAINS: CritterId[][] = [
  ["wolf", "goat", "cabbage"], ["fox", "hen", "seeds"], ["cat", "mouse", "cheese"], ["dog", "cat", "mouse"], ["fox", "mouse", "cheese"],
];

export const riverShape = (level: number) =>
  [{ size: 3, seats: 1, minPar: 7 }, { size: 4, seats: 2, minPar: 5 }, { size: 5, seats: 2, minPar: 7 }][Math.min(level, 2)];

export function makeRiver(cast: CritterId[], seats: number): River {
  const dangers: [number, number][] = [];
  for (const d of DANGERS) {
    const a = cast.indexOf(d.a), b = cast.indexOf(d.b);
    if (a >= 0 && b >= 0) dangers.push([a, b]);
  }
  const r: River = { cast, dangers, seats, par: 0 };
  r.par = riverPar(r);
  return r;
}

/** A solvable board for the level. Level 0 is the classic three-passenger puzzle with a random cast. */
export function riverRound(level: number, rng: Rng): River {
  const shape = riverShape(level);
  if (shape.size === 3) return makeRiver(shuffle(rng, pick(rng, CHAINS)), 1);
  for (let tries = 0; tries < 400; tries++) {
    const cast = shuffle(rng, ALL_CRITTERS).slice(0, shape.size);
    const r = makeRiver(cast, shape.seats);
    if (r.dangers.length >= shape.size - 1 && r.par >= shape.minPar) return r;
  }
  // Known good fallbacks.
  return level === 1 ? makeRiver(["wolf", "goat", "cabbage", "hen"], 2) : makeRiver(["fox", "hen", "seeds", "cat", "mouse"], 2);
}

export const dangerText = (r: River, pair: [number, number]) =>
  DANGERS.find((d) => d.a === r.cast[pair[0]] && d.b === r.cast[pair[1]])?.text ?? "";

/* ───────────── Bridge and torch ───────────── */

export type Bridge = { times: number[]; limit: number };

/** Fastest total time to bring everyone across (Dijkstra over who is across and where the torch is). */
export function bridgeBest(times: number[]): number {
  const n = times.length;
  const full = (1 << n) - 1;
  const key = (mask: number, torch: number) => mask * 2 + torch;
  const dist = new Map<number, number>([[key(0, 0), 0]]);
  const open: [number, number, number][] = [[0, 0, 0]];
  while (open.length) {
    open.sort((a, b) => a[0] - b[0]);
    const [d, mask, torch] = open.shift()!;
    if (d > (dist.get(key(mask, torch)) ?? Infinity)) continue;
    if (mask === full) return d;
    const here = times.map((_, i) => i).filter((i) => ((mask >> i) & 1) === torch);
    for (let a = 0; a < here.length; a++)
      for (let b = a; b < here.length; b++) {
        const group = a === b ? [here[a]] : [here[a], here[b]];
        let m = mask;
        for (const g of group) m ^= 1 << g;
        const nd = d + Math.max(...group.map((g) => times[g]));
        const k = key(m, 1 - torch);
        if (nd < (dist.get(k) ?? Infinity)) { dist.set(k, nd); open.push([nd, m, 1 - torch]); }
      }
  }
  return Infinity;
}

export function bridgeRound(level: number, rng: Rng): Bridge {
  const n = [3, 4, 5][Math.min(level, 2)];
  const top = [6, 10, 12][Math.min(level, 2)];
  for (let tries = 0; tries < 200; tries++) {
    const set = new Set<number>([1]);
    while (set.size < n) set.add(int(rng, 2, top));
    const times = [...set].sort((a, b) => a - b);
    // From four walkers on, keep boards where sending the two fastest first is a real trick.
    const slowFirst = times.slice(1).reduce((s, t) => s + t, 0) + times[0] * (n - 2);
    const best = bridgeBest(times);
    if (n >= 4 && best === slowFirst) continue;
    return { times, limit: best };
  }
  return n === 4 ? { times: [1, 2, 5, 10], limit: 17 } : { times: [1, 2, 5], limit: 8 };
}

/** Walkers that may cross together: one or two, all on the torch side. */
export function bridgeCanCross(side: number[], torch: number, group: number[]) {
  return group.length >= 1 && group.length <= 2 && group.every((i) => side[i] === torch);
}

/* ───────────── Water jugs ───────────── */

export type Jugs = { caps: number[]; target: number; par: number };

export type JugMove = { kind: "fill" | "empty"; jug: number } | { kind: "pour"; from: number; to: number };

export function jugApply(caps: number[], s: number[], m: JugMove): number[] {
  const next = s.slice();
  if (m.kind === "fill") next[m.jug] = caps[m.jug];
  else if (m.kind === "empty") next[m.jug] = 0;
  else if (m.kind === "pour") {
    const amount = Math.min(s[m.from], caps[m.to] - s[m.to]);
    next[m.from] -= amount;
    next[m.to] += amount;
  }
  return next;
}

export function jugMoves(n: number): JugMove[] {
  const out: JugMove[] = [];
  for (let i = 0; i < n; i++) out.push({ kind: "fill", jug: i }, { kind: "empty", jug: i });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) out.push({ kind: "pour", from: i, to: j });
  return out;
}

/** Fewest moves until some jug holds each amount, from empty jugs. */
export function jugDistances(caps: number[]): Map<number, number> {
  const start = caps.map(() => 0);
  const seen = new Map<string, number>([[start.join(), 0]]);
  const queue = [start];
  const best = new Map<number, number>();
  const moves = jugMoves(caps.length);
  for (let q = 0; q < queue.length; q++) {
    const s = queue[q];
    const d = seen.get(s.join())!;
    for (const v of s) if (!best.has(v)) best.set(v, d);
    for (const m of moves) {
      const t = jugApply(caps, s, m);
      const k = t.join();
      if (!seen.has(k)) { seen.set(k, d + 1); queue.push(t); }
    }
  }
  return best;
}

export const jugDone = (s: number[], target: number) => s.includes(target);

const JUG_SETS = [
  [[3, 5], [2, 5], [3, 4], [4, 5], [3, 7], [2, 7]],
  [[4, 7], [5, 8], [3, 8], [5, 9], [4, 9], [7, 9], [5, 7]],
  [[3, 5, 8], [3, 7, 10], [4, 5, 9], [2, 5, 9], [3, 4, 9], [5, 6, 11]],
];
const JUG_PAR = [[2, 6], [4, 10], [5, 10]];

export function jugRound(level: number, rng: Rng): Jugs {
  const l = Math.min(level, 2);
  for (let tries = 0; tries < 100; tries++) {
    const caps = pick(rng, JUG_SETS[l]);
    const dist = jugDistances(caps);
    const [lo, hi] = JUG_PAR[l];
    const options = [...dist.entries()].filter(([v, d]) => v > 0 && !caps.includes(v) && d >= lo && d <= hi);
    if (!options.length) continue;
    const [target, par] = pick(rng, options);
    return { caps, target, par };
  }
  return { caps: [3, 5], target: 4, par: 6 };
}

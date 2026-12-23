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

/** Three passengers with a single pair of rivals and a harmless third: a shorter puzzle than the classic one. */
const WARM_UPS: CritterId[][] = [
  ["wolf", "goat", "seeds"], ["fox", "hen", "cabbage"], ["cat", "mouse", "cabbage"], ["dog", "cat", "cheese"],
  ["hen", "seeds", "dog"], ["mouse", "cheese", "goat"],
];

const pools = new Map<string, CritterId[][]>();
/** Every group of `size` passengers that makes a real puzzle: at least `dangers` pairs of rivals and `minPar` crossings. */
export function riverPool(size: number, seats: number, dangers: number, minPar: number): CritterId[][] {
  const key = [size, seats, dangers, minPar].join();
  let pool = pools.get(key);
  if (!pool) {
    pool = [];
    const go = (from: number, cast: CritterId[]) => {
      if (cast.length === size) {
        const r = makeRiver(cast, seats);
        if (r.dangers.length >= dangers && r.par >= minPar) pool!.push(cast);
        return;
      }
      for (let i = from; i < ALL_CRITTERS.length; i++) go(i + 1, [...cast, ALL_CRITTERS[i]]);
    };
    go(0, []);
    pools.set(key, pool);
  }
  return pool;
}

/**
 * A solvable board for the level. `board` is the number of the river in the level, and the two rivers of
 * the first two levels are different puzzles. Easy: first one pair of rivals (five crossings), then the
 * classic chain of three (seven). Medium: four passengers, first with two seats (five crossings), then
 * with one seat (nine). Without `board` the level's main puzzle comes back.
 */
export function riverRound(level: number, rng: Rng, board?: number): River {
  const shape = riverShape(level);
  if (shape.size === 3) return makeRiver(shuffle(rng, pick(rng, board === 0 ? WARM_UPS : CHAINS)), 1);
  if (shape.size === 4 && board !== undefined && board > 0) return makeRiver(shuffle(rng, pick(rng, riverPool(4, 1, 2, 9))), 1);
  return makeRiver(shuffle(rng, pick(rng, riverPool(shape.size, shape.seats, shape.size - 1, shape.minPar))), shape.seats);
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
  // Three jugs: the large one holds what the two small ones hold together, and every set has long measurements.
  [[3, 10, 13], [4, 9, 13], [5, 8, 13], [6, 7, 13], [5, 7, 12], [5, 6, 11], [3, 8, 11], [4, 7, 11], [2, 9, 11], [5, 10, 12]],
];
/**
 * Fewest moves of a board, by level. The ranges do not overlap, so every board of a level needs more moves
 * than every board of the level before it: 4 to 6, then 8 (with two jugs the count is always even), then 9 to 12.
 * Easy starts at four: "fill, pour" is not a puzzle.
 */
export const JUG_PAR = [[4, 6], [7, 8], [9, 12]];

/** Why a move changes nothing, in words for the player; null when the move does something. */
export function jugNoop(caps: number[], s: number[], m: JugMove): string | null {
  if (m.kind !== "pour") {
    if (m.kind === "fill") return s[m.jug] === caps[m.jug] ? "הכלי הזה כבר מלא עד הסוף" : null;
    return s[m.jug] === 0 ? "הכלי הזה כבר ריק" : null;
  }
  if (s[m.from] === 0) return "הכלי שבחרתם ריק, אין ממנו מה למזוג. מלאו אותו קודם";
  if (s[m.to] === caps[m.to]) return "הכלי השני כבר מלא, אין בו מקום לעוד מים";
  return null;
}

export const jugKey = (j: Jugs) => j.caps.join() + ">" + j.target;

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

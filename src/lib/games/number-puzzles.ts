// Number puzzles: balance scale, exact change, Euclid's rectangle, number machine,
// fraction pours, segment cover, halving search and the last-match game.
import { int, pick, shuffle, type Rng } from "./rng";

/* ───────────── Balance scale ───────────── */

/** Where each weight sits: -1 beside the parcel (left pan), 0 off the scale, 1 on the right pan. */
export type Pan = -1 | 0 | 1;

export const balanceWeights = (level: number) => [[1, 2, 4], [1, 3, 9], [1, 3, 9, 27]][Math.min(level, 2)];

/** Right pan minus left pan. Zero means balanced. */
export const balanceDiff = (parcel: number, weights: number[], pans: Pan[]) =>
  weights.reduce((d, w, i) => d + pans[i] * w, 0) - parcel;

export function balanceSolve(parcel: number, weights: number[]): Pan[] | null {
  const n = weights.length;
  for (let code = 0; code < 3 ** n; code++) {
    const pans = Array.from({ length: n }, (_, i) => (Math.floor(code / 3 ** i) % 3) - 1) as Pan[];
    if (balanceDiff(parcel, weights, pans) === 0) return pans;
  }
  return null;
}

export function balanceRound(level: number, rng: Rng): { parcel: number; weights: number[] } {
  const weights = balanceWeights(level);
  const range = [[1, 7], [2, 13], [5, 40]][Math.min(level, 2)];
  // Skip parcels equal to a single weight from the medium level on: those need no thought.
  for (;;) {
    const parcel = int(rng, range[0], range[1]);
    if (level > 0 && weights.includes(parcel)) continue;
    return { parcel, weights };
  }
}

/* ───────────── Exact change ───────────── */

export const MONEY = [1, 2, 5, 10, 20, 50] as const;

export function minPieces(amount: number, pieces: readonly number[]): number {
  const best = Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const p of pieces) if (p <= a) best[a] = Math.min(best[a], best[a - p] + 1);
  return best[amount];
}

export type Till = { price: number; paid: number; amount: number; pieces: number[]; least: number; exact: boolean };

export function changeRound(level: number, rng: Rng): Till {
  if (level === 0) {
    const pieces = [1, 2, 5, 10];
    const amount = int(rng, 3, 20);
    return { price: amount, paid: 0, amount, pieces, least: minPieces(amount, pieces), exact: false };
  }
  if (level === 1) {
    const pieces = [1, 2, 5, 10, 20];
    const amount = int(rng, 11, 49);
    return { price: amount, paid: 0, amount, pieces, least: minPieces(amount, pieces), exact: true };
  }
  const pieces = [1, 2, 5, 10, 20];
  const paid = pick(rng, [20, 50, 100]);
  const price = int(rng, Math.ceil(paid * 0.35), paid - 3);
  const amount = paid - price;
  return { price, paid, amount, pieces, least: minPieces(amount, pieces), exact: true };
}

/* ───────────── Euclid's rectangle ───────────── */

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Division steps of Euclid's algorithm: the fewest cuts when each cut removes every whole square. */
export function euclidSteps(a: number, b: number): number {
  let n = 0;
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y) { [x, y] = [y, x % y]; n++; }
  return n;
}

const quotients = (a: number, b: number) => {
  const q: number[] = [];
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y) { q.push(Math.floor(x / y)); [x, y] = [y, x % y]; }
  return q;
};

export function euclidRound(level: number, rng: Rng): { a: number; b: number } {
  const [max, minSteps, maxSteps] = [[24, 1, 3], [60, 2, 4], [120, 3, 5]][Math.min(level, 2)];
  for (;;) {
    const a = int(rng, 6, max), b = int(rng, 3, a - 1);
    const q = quotients(a, b);
    if (q.length < minSteps || q.length > maxSteps || Math.max(...q) > 5) continue;
    if (level > 0 && gcd(a, b) === 1 && rng() < 0.6) continue;
    return { a, b };
  }
}

/** Cut k squares of the short side off the long side. Null when k squares do not fit. */
export function euclidCut(w: number, h: number, k: number): { w: number; h: number; done: boolean } | null {
  const long = Math.max(w, h), short = Math.min(w, h);
  if (k < 1 || k * short > long) return null;
  const rest = long - k * short;
  if (rest === 0) return { w: short, h: short, done: true };
  return w >= h ? { w: rest, h, done: false } : { w, h: rest, done: false };
}

/* ───────────── Number machine ───────────── */

export type OpId = "add1" | "add2" | "add3" | "sub1" | "sub2" | "mul2" | "mul3" | "half";

export const OPS: Record<OpId, { label: string; say: string; run: (n: number) => number | null }> = {
  add1: { label: "+1", say: "ועוד אחת", run: (n) => n + 1 },
  add2: { label: "+2", say: "ועוד שתיים", run: (n) => n + 2 },
  add3: { label: "+3", say: "ועוד שלוש", run: (n) => n + 3 },
  sub1: { label: "−1", say: "פחות אחת", run: (n) => (n >= 1 ? n - 1 : null) },
  sub2: { label: "−2", say: "פחות שתיים", run: (n) => (n >= 2 ? n - 2 : null) },
  mul2: { label: "×2", say: "כפול שתיים", run: (n) => n * 2 },
  mul3: { label: "×3", say: "כפול שלוש", run: (n) => n * 3 },
  half: { label: "÷2", say: "חלקי שתיים", run: (n) => (n % 2 === 0 ? n / 2 : null) },
};

/** Fewest operations from start to target, values kept between 0 and cap. */
export function machinePar(start: number, target: number, ops: OpId[], cap = 200): number {
  const dist = new Map([[start, 0]]);
  const queue = [start];
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    if (v === target) return dist.get(v)!;
    for (const id of ops) {
      const n = OPS[id].run(v);
      if (n === null || n > cap || dist.has(n)) continue;
      dist.set(n, dist.get(v)! + 1);
      queue.push(n);
    }
  }
  return -1;
}

const MACHINE_OPS: OpId[][][] = [
  [["add1", "mul2"], ["add2", "mul2"], ["add1", "mul3"]],
  [["mul2", "mul3", "sub1"], ["mul3", "add1", "sub2"], ["mul2", "add3", "sub1"]],
  [["mul2", "mul3", "sub2", "half"], ["mul3", "add2", "sub1", "half"], ["mul2", "add3", "sub2", "half"]],
];
const MACHINE_PAR = [[2, 3], [3, 4], [4, 5]];

export function machineRound(level: number, rng: Rng): { start: number; target: number; ops: OpId[]; par: number; limit: number } {
  const l = Math.min(level, 2);
  for (;;) {
    const ops = pick(rng, MACHINE_OPS[l]);
    const start = int(rng, 1, 9);
    const target = int(rng, 10, [30, 60, 99][l]);
    const par = machinePar(start, target, ops);
    if (par < MACHINE_PAR[l][0] || par > MACHINE_PAR[l][1]) continue;
    return { start, target, ops, par, limit: l === 2 ? par : par + 1 };
  }
}

/* ───────────── Fraction pours ───────────── */

export type Fill = { den: number; cups: number[]; target: number; pours: number; lines: boolean };

/** Reduced fraction text, e.g. units 9 of 12 → "3/4". */
export function fraction(units: number, den: number): [number, number] {
  const g = gcdPos(units, den);
  return [units / g, den / g];
}
const gcdPos = (a: number, b: number): number => (b ? gcdPos(b, a % b) : a);

export const fillShape = (level: number) =>
  [{ den: 4, cups: [2, 1], pours: [2, 3], lines: true }, { den: 6, cups: [3, 2, 1], pours: [2, 2], lines: true }, { den: 12, cups: [6, 4, 3, 2], pours: [2, 3], lines: false }][Math.min(level, 2)];

/** Sums reachable with exactly k pours. */
export function fillSums(cups: number[], k: number): Set<number> {
  let sums = new Set([0]);
  for (let i = 0; i < k; i++) {
    const next = new Set<number>();
    for (const s of sums) for (const c of cups) next.add(s + c);
    sums = next;
  }
  return sums;
}

export function fillRound(level: number, rng: Rng): Fill {
  const s = fillShape(level);
  for (;;) {
    const pours = int(rng, s.pours[0], s.pours[1]);
    const chosen = Array.from({ length: pours }, () => pick(rng, s.cups));
    const target = chosen.reduce((a, b) => a + b, 0);
    if (target > s.den || target === s.den) continue;
    // A target that one single cup already makes would not need the pour count.
    if (s.cups.includes(target)) continue;
    return { den: s.den, cups: s.cups, target, pours, lines: s.lines };
  }
}

/* ───────────── Segment cover ───────────── */

export type Segment = { a: number; b: number };
export type Cover = { n: number; pieces: Segment[]; solution: number[] };

export const coverShape = (level: number) =>
  [{ n: 6, maxLen: 3, decoys: 2 }, { n: 10, maxLen: 4, decoys: 3 }, { n: 14, maxLen: 4, decoys: 5 }][Math.min(level, 2)];

export function coverCounts(n: number, pieces: Segment[], on: boolean[]): number[] {
  const counts = Array(n).fill(0);
  pieces.forEach((p, i) => { if (on[i]) for (let x = p.a; x <= p.b; x++) counts[x - 1]++; });
  return counts;
}

export function coverRound(level: number, rng: Rng): Cover {
  const s = coverShape(level);
  const parts: Segment[] = [];
  for (let a = 1; a <= s.n;) {
    const len = Math.min(int(rng, 1, s.maxLen), s.n - a + 1);
    parts.push({ a, b: a + len - 1 });
    a += len;
  }
  const same = (x: Segment, y: Segment) => x.a === y.a && x.b === y.b;
  const decoys: Segment[] = [];
  while (decoys.length < s.decoys) {
    const len = int(rng, 2, s.maxLen);
    const a = int(rng, 1, s.n - len + 1);
    const d = { a, b: a + len - 1 };
    if (!parts.some((p) => same(p, d)) && !decoys.some((p) => same(p, d))) decoys.push(d);
  }
  const all = shuffle(rng, [...parts.map((p) => ({ p, sol: true })), ...decoys.map((p) => ({ p, sol: false }))]);
  return { n: s.n, pieces: all.map((x) => x.p), solution: all.flatMap((x, i) => (x.sol ? [i] : [])) };
}

/* ───────────── Halving search ───────────── */

export const bisectShape = (level: number) => [{ max: 15, guesses: 4 }, { max: 31, guesses: 5 }, { max: 100, guesses: 7 }][Math.min(level, 2)];

/** Guesses always enough with halving: the smallest g with 2^g − 1 ≥ size. */
export const guessesNeeded = (size: number) => Math.ceil(Math.log2(size + 1));

export function bisectGuess(lo: number, hi: number, guess: number, secret: number) {
  if (guess === secret) return { lo: guess, hi: guess, result: "hit" as const };
  if (guess < secret) return { lo: Math.max(lo, guess + 1), hi, result: "higher" as const };
  return { lo, hi: Math.min(hi, guess - 1), result: "lower" as const };
}

/* ───────────── Last match ───────────── */

export const nimShape = (level: number) =>
  [{ pile: [7, 10], take: 2, smart: 0.5 }, { pile: [12, 20], take: 3, smart: 0.85 }, { pile: [20, 30], take: 4, smart: 1 }][Math.min(level, 2)];

/** The player moves first and always has a winning start: the pile is not a multiple of take + 1. */
export function nimRound(level: number, rng: Rng): { pile: number; take: number; smart: number } {
  const s = nimShape(level);
  for (;;) {
    const pile = int(rng, s.pile[0], s.pile[1]);
    if (pile % (s.take + 1) !== 0) return { pile, take: s.take, smart: s.smart };
  }
}

/** The winning take (leaves a multiple of take + 1), or 0 when no take wins. */
export const nimWinningTake = (pile: number, take: number) => pile % (take + 1);

export function nimReply(pile: number, take: number, smart: number, rng: Rng): number {
  const win = nimWinningTake(pile, take);
  if (win && rng() < smart) return win;
  return int(rng, 1, Math.min(take, pile));
}

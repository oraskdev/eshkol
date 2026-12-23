// Number puzzles: balance scale, exact change, Euclid's rectangle, number machine,
// fraction pours, segment cover, halving search and the last-match game.
import { int, pick, shuffle, type Rng } from "./rng";

/* ───────────── Runs without repeats ───────────── */

/**
 * Draws until the result has a key that is new for this run, then remembers the key. When the
 * pool is used up (no new key after `tries` draws) the memory is cleared and the run goes on.
 */
export function unseen<T>(used: Set<string> | undefined, make: () => T, key: (t: T) => string | number, tries = 80): T {
  let t = make();
  if (!used) return t;
  for (let i = 0; i < tries && used.has(String(key(t))); i++) t = make();
  if (used.has(String(key(t)))) used.clear();
  used.add(String(key(t)));
  return t;
}

/* ───────────── Balance scale ───────────── */

/** Where each weight sits: -1 beside the parcel (left pan), 0 off the scale, 1 on the right pan. */
export type Pan = -1 | 0 | 1;

export const balanceWeights = (level: number) => [[1, 2, 4, 8], [1, 3, 9], [1, 3, 9, 27]][Math.min(level, 2)];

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

/** Fewest weights on the scale that balance the parcel. */
export function balanceLeast(parcel: number, weights: number[]): number {
  const n = weights.length;
  let best = Infinity;
  for (let code = 0; code < 3 ** n; code++) {
    const pans = Array.from({ length: n }, (_, i) => (Math.floor(code / 3 ** i) % 3) - 1) as Pan[];
    if (balanceDiff(parcel, weights, pans) === 0) best = Math.min(best, pans.filter((p) => p !== 0).length);
  }
  return best;
}

/** `used` remembers the parcels of this run so that no parcel comes twice. */
export function balanceRound(level: number, rng: Rng, used?: Set<string>): { parcel: number; weights: number[] } {
  const weights = balanceWeights(level);
  const range = [[3, 15], [2, 13], [5, 40]][Math.min(level, 2)];
  // A parcel equal to a single weight needs one tap and no thought: every parcel takes two weights or more.
  return unseen(used, () => {
    for (;;) {
      const parcel = int(rng, range[0], range[1]);
      if (!weights.includes(parcel)) return { parcel, weights };
    }
  }, (r) => r.parcel);
}

/** Width of a weight in the drawing, in SVG units. */
export const weightSize = (w: number) => 14 + Math.log(w + 1) * 6;

/**
 * Puts the things on one pan side by side, centred on the pan. When they are wider than the pan
 * they all shrink together, so nothing hangs over the edge of the drawing.
 */
export function panLayout(widths: number[], centre: number, room: number, gap = 2): { xs: number[]; scale: number } {
  const total = widths.reduce((s, w) => s + w, 0) + gap * Math.max(0, widths.length - 1);
  const scale = total > room ? room / total : 1;
  let x = centre - (total * scale) / 2;
  const xs = widths.map((w) => {
    const c = x + (w * scale) / 2;
    x += (w + gap) * scale;
    return c;
  });
  return { xs, scale };
}

/* ───────────── Exact change ───────────── */

export const MONEY = [1, 2, 5, 10, 20, 50] as const;

export function minPieces(amount: number, pieces: readonly number[]): number {
  const best = Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const p of pieces) if (p <= a) best[a] = Math.min(best[a], best[a - p] + 1);
  return best[amount];
}

/** `limit` is how many coins and notes fit on the tray; `exact` means the fewest possible are required. */
export type Till = { price: number; paid: number; amount: number; pieces: number[]; least: number; exact: boolean; limit: number };

function changeDraw(level: number, rng: Rng): Till {
  if (level === 0) {
    // One spare place on the tray: paying everything in 1-shekel coins never fits.
    const pieces = [1, 2, 5, 10];
    const amount = int(rng, 4, 20);
    const least = minPieces(amount, pieces);
    return { price: amount, paid: 0, amount, pieces, least, exact: false, limit: least + 1 };
  }
  const pieces = [1, 2, 5, 10, 20];
  if (level === 1) {
    const amount = int(rng, 11, 49);
    const least = minPieces(amount, pieces);
    return { price: amount, paid: 0, amount, pieces, least, exact: true, limit: least };
  }
  const paid = pick(rng, [20, 50, 100]);
  const price = int(rng, Math.ceil(paid * 0.35), paid - 3);
  const amount = paid - price;
  const least = minPieces(amount, pieces);
  return { price, paid, amount, pieces, least, exact: true, limit: least };
}

/** No amount comes twice in a run (`used`), and no amount is a single coin or note. */
export function changeRound(level: number, rng: Rng, used?: Set<string>): Till {
  return unseen(used, () => {
    for (;;) {
      const t = changeDraw(level, rng);
      if (t.least >= 2) return t;
    }
  }, (t) => t.paid + ":" + t.amount);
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

export function euclidRound(level: number, rng: Rng, used?: Set<string>): { a: number; b: number } {
  const [max, minSteps, maxSteps] = [[24, 1, 3], [60, 2, 4], [120, 3, 5]][Math.min(level, 2)];
  return unseen(used, () => {
    for (;;) {
      const a = int(rng, 6, max), b = int(rng, 3, a - 1);
      const q = quotients(a, b);
      if (q.length < minSteps || q.length > maxSteps || Math.max(...q) > 5) continue;
      if (level > 0 && gcd(a, b) === 1 && rng() < 0.6) continue;
      return { a, b };
    }
  }, (p) => p.a + "x" + p.b);
}

/** How many whole squares of the short side fit along the long side: the one right cut. */
export const euclidFit = (w: number, h: number) => Math.floor(Math.max(w, h) / Math.min(w, h));

/** Sides of the squares cut on the way, in order. The last one is the greatest common divisor. */
export function euclidSides(a: number, b: number): number[] {
  const sides: number[] = [];
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y) { sides.push(y); [x, y] = [y, x % y]; }
  return sides;
}

/**
 * Answers for "what is the greatest common divisor": the right one among tempting wrong ones
 * (sides of the squares cut earlier, then near values), in rising order.
 */
export function gcdChoices(a: number, b: number, rng: Rng, count = 4): number[] {
  const g = gcd(a, b);
  const wrong: number[] = [];
  const add = (v: number) => { if (v >= 1 && v !== g && !wrong.includes(v) && wrong.length < count - 1) wrong.push(v); };
  for (const s of shuffle(rng, euclidSides(a, b))) add(s);
  for (const v of shuffle(rng, [1, g * 2, g + 1, g - 1, Math.abs(a - b), g + 2])) add(v);
  for (let v = g + 3; wrong.length < count - 1; v++) add(v);
  return [g, ...wrong].sort((x, y) => x - y);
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

/** One shortest list of operations from start to target, or null when the target cannot be reached. */
export function machinePath(start: number, target: number, ops: OpId[], cap = 200): OpId[] | null {
  const from = new Map<number, { prev: number; op: OpId } | null>([[start, null]]);
  const queue = [start];
  for (let q = 0; q < queue.length; q++) {
    const v = queue[q];
    if (v === target) {
      const path: OpId[] = [];
      for (let step = from.get(v); step; step = from.get(step.prev)) path.unshift(step.op);
      return path;
    }
    for (const id of ops) {
      const n = OPS[id].run(v);
      if (n === null || n > cap || from.has(n)) continue;
      from.set(n, { prev: v, op: id });
      queue.push(n);
    }
  }
  return null;
}

const MACHINE_OPS: OpId[][][] = [
  [["add1", "mul2"], ["add2", "mul2"], ["add1", "mul3"]],
  [["mul2", "mul3", "sub1"], ["mul3", "add1", "sub2"], ["mul2", "add3", "sub1"]],
  [["mul2", "mul3", "sub2", "half"], ["mul3", "add2", "sub1", "half"], ["mul2", "add3", "sub2", "half"]],
];
const MACHINE_PAR = [[2, 3], [3, 4], [4, 5]];

export function machineRound(level: number, rng: Rng, used?: Set<string>): { start: number; target: number; ops: OpId[]; par: number; limit: number } {
  const l = Math.min(level, 2);
  return unseen(used, () => {
    for (;;) {
      const ops = pick(rng, MACHINE_OPS[l]);
      const start = int(rng, 1, 9);
      const target = int(rng, 10, [30, 60, 99][l]);
      const par = machinePar(start, target, ops);
      if (par < MACHINE_PAR[l][0] || par > MACHINE_PAR[l][1]) continue;
      return { start, target, ops, par, limit: l === 2 ? par : par + 1 };
    }
  }, (m) => m.start + ">" + m.target);
}

/* ───────────── Fraction pours ───────────── */

/**
 * All amounts are in units of 1/den of the vessel. `start` is already in the vessel, `target` is the
 * pink line, `least` is the fewest pours that get there and `pours` is how many pours are allowed.
 */
export type Fill = { den: number; cups: number[]; start: number; target: number; pours: number; least: number; lines: boolean };

/** Reduced fraction text, e.g. units 9 of 12 → "3/4". */
export function fraction(units: number, den: number): [number, number] {
  const g = gcdPos(units, den);
  return [units / g, den / g];
}
const gcdPos = (a: number, b: number): number => (b ? gcdPos(b, a % b) : a);

/** Vessels of each level: the size of a unit, the cups on offer and how full the vessel may start. */
const FILL_SHAPES: { den: number; cups: number[]; starts: number[] }[][] = [
  // Easy: halves and quarters, eighths, and a half with a third. Guide lines and one spare pour.
  [{ den: 4, cups: [2, 1], starts: [0] }, { den: 8, cups: [4, 2, 1], starts: [0, 1] }, { den: 6, cups: [3, 2], starts: [0] }],
  // Medium: halves, thirds and sixths in different cup sets, and quarters next to thirds.
  [{ den: 6, cups: [3, 2, 1], starts: [0] }, { den: 6, cups: [2, 1], starts: [0] }, { den: 6, cups: [3, 1], starts: [0] }, { den: 12, cups: [6, 4, 3], starts: [0] }],
  // Hard: four kinds of cups, no guide lines, and the vessel may start partly full.
  [{ den: 12, cups: [6, 4, 3, 2], starts: [0, 1, 3] }],
];

/**
 * Every board of a level. Left out: a target that one cup reaches from the start, and a target
 * that the smallest cup alone reaches in time, so that tapping one cup again and again never wins.
 */
export function fillPool(level: number): Fill[] {
  const l = Math.min(level, 2);
  const out: Fill[] = [];
  for (const s of FILL_SHAPES[l]) {
    const small = Math.min(...s.cups);
    const smallOnly = (need: number, pours: number) => need % small === 0 && need / small <= pours;
    for (const start of s.starts)
      for (let target = start + 1; target < s.den; target++) {
        const need = target - start;
        const least = minPieces(need, s.cups);
        if (!Number.isFinite(least) || least < 2 || smallOnly(need, least)) continue;
        // The easy level allows one spare pour where that does not open the way for the smallest cup alone.
        const pours = l === 0 && !smallOnly(need, least + 1) ? least + 1 : least;
        out.push({ den: s.den, cups: s.cups, start, target, least, pours, lines: l < 2 });
      }
  }
  return out;
}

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

/** The same target fraction never comes twice in a run (`used`). */
export function fillRound(level: number, rng: Rng, used?: Set<string>): Fill {
  const pool = fillPool(level);
  return unseen(used, () => pick(rng, pool), (f) => fraction(f.target, f.den).join("/"));
}

/* ───────────── Segment cover ───────────── */

export type Segment = { a: number; b: number };
export type Cover = { n: number; pieces: Segment[]; solution: number[] };

/** On the long lines a one-cell piece would be too narrow for a finger, so pieces there span two cells or more. */
export const coverShape = (level: number) =>
  [{ n: 6, minLen: 1, maxLen: 3, decoys: 2 }, { n: 10, minLen: 2, maxLen: 4, decoys: 3 }, { n: 14, minLen: 2, maxLen: 4, decoys: 5 }][Math.min(level, 2)];

export function coverCounts(n: number, pieces: Segment[], on: boolean[]): number[] {
  const counts = Array(n).fill(0);
  pieces.forEach((p, i) => { if (on[i]) for (let x = p.a; x <= p.b; x++) counts[x - 1]++; });
  return counts;
}

const segmentsOverlap = (x: Segment, y: Segment) => x.a <= y.b && y.a <= x.b;

export function coverRound(level: number, rng: Rng, used?: Set<string>): Cover {
  return unseen(used, () => coverDraw(level, rng), (c) => c.pieces.map((p) => p.a + "-" + p.b).sort().join(" "));
}

function coverDraw(level: number, rng: Rng): Cover {
  const s = coverShape(level);
  const parts: Segment[] = [];
  for (let a = 1; a <= s.n;) {
    // Only lengths that leave nothing or at least one more whole piece.
    const rest = s.n - a + 1;
    const lens: number[] = [];
    for (let len = s.minLen; len <= Math.min(s.maxLen, rest); len++) if (rest - len === 0 || rest - len >= s.minLen) lens.push(len);
    const len = pick(rng, lens);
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

/** True when the pieces of one shelf row, taken together, cover every cell of the line exactly once. */
export function coverRowIsExact(c: Cover, rows: number[], r: number): boolean {
  return coverCounts(c.n, c.pieces, rows.map((x) => x === r)).every((x) => x === 1);
}

/**
 * The shelf row of every piece. Pieces in one row never overlap, and no single row is an exact
 * cover of the line: neither the planned cover nor a second one built from the spare pieces.
 * So the answer can never be read off the shelf as one row from left to right.
 */
export function coverShelf(c: Cover, rng: Rng): number[] {
  const fits = (rows: number[], i: number, r: number) => !c.pieces.some((p, j) => rows[j] === r && segmentsOverlap(p, c.pieces[i]));
  const exactRow = (rows: number[], count: number) => { for (let r = 0; r < count; r++) if (coverRowIsExact(c, rows, r)) return r; return -1; };
  let best: number[] | null = null, bestCount = Infinity;
  for (let t = 0; t < 60; t++) {
    const rows: number[] = Array(c.pieces.length).fill(-1);
    let count = 0;
    for (const i of shuffle(rng, c.pieces.map((_, k) => k))) {
      const free: number[] = [];
      for (let r = 0; r < count; r++) if (fits(rows, i, r)) free.push(r);
      rows[i] = free.length ? pick(rng, free) : count++;
    }
    if (count >= bestCount || exactRow(rows, count) >= 0) continue;
    best = rows;
    bestCount = count;
  }
  if (best) return best;
  // Never reached in practice: put every piece in the first row it fits, then lift one piece out of a row that covers the whole line.
  const rows: number[] = Array(c.pieces.length).fill(-1);
  let count = 0;
  c.pieces.forEach((_, i) => {
    let r = 0;
    while (r < count && !fits(rows, i, r)) r++;
    rows[i] = r;
    count = Math.max(count, r + 1);
  });
  for (let r = exactRow(rows, count); r >= 0; r = exactRow(rows, count)) rows[rows.indexOf(r)] = count++;
  return rows;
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
  [{ pile: [5, 13], take: 2, smart: 0.5 }, { pile: [12, 20], take: 3, smart: 0.85 }, { pile: [20, 30], take: 4, smart: 1 }][Math.min(level, 2)];

/** Every pile the level can deal. The player moves first and always has a winning start: no pile is a multiple of take + 1. */
export function nimPiles(level: number): number[] {
  const s = nimShape(level);
  return Array.from({ length: s.pile[1] - s.pile[0] + 1 }, (_, i) => s.pile[0] + i).filter((p) => p % (s.take + 1) !== 0);
}

/** A level run deals at most 5 games (3 wins and 2 losses), and every level has 6 piles or more, so no pile comes twice in a run (`used`). */
export function nimRound(level: number, rng: Rng, used?: Set<string>): { pile: number; take: number; smart: number } {
  const s = nimShape(level), piles = nimPiles(level);
  // More tries than the default: with one pile left out of six, a random draw has to find it.
  return unseen(used, () => ({ pile: pick(rng, piles), take: s.take, smart: s.smart }), (g) => g.pile, 400);
}

/**
 * Why the rival could win: the player's last turn that had a winning take and missed it.
 * `best` is the take that would have left the rival a multiple of take + 1.
 */
export function nimMistake(turns: { before: number; took: number }[], take: number): { before: number; best: number } | null {
  for (let i = turns.length - 1; i >= 0; i--) {
    const { before, took } = turns[i];
    const best = nimWinningTake(before, take);
    if (best && took !== best) return { before, best };
  }
  return null;
}

/** The winning take (leaves a multiple of take + 1), or 0 when no take wins. */
export const nimWinningTake = (pile: number, take: number) => pile % (take + 1);

export function nimReply(pile: number, take: number, smart: number, rng: Rng): number {
  const win = nimWinningTake(pile, take);
  if (win && rng() < smart) return win;
  return int(rng, 1, Math.min(take, pile));
}

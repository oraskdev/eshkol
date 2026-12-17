// Question generators and answer checks for the number games.
import { int, nearMisses, pick, shuffle, type Rng } from "./rng";

/* ---------- Binary vault ---------- */
export const vaultBits = (level: number) => [4, 5, 6][Math.min(level, 2)];
export const vaultSeconds = (level: number) => [16, 14, 14][Math.min(level, 2)];
/** Switch i is worth 2^i. */
export const bitsValue = (bits: readonly boolean[]) => bits.reduce((s, on, i) => s + (on ? 2 ** i : 0), 0);
/** Targets avoid the trivial all-off code and, after the first level, single-switch codes. */
export function vaultTarget(level: number, rng: Rng, previous?: number): number {
  const max = 2 ** vaultBits(level) - 1;
  for (;;) {
    const t = int(rng, 1, max);
    const single = (t & (t - 1)) === 0;
    if (t !== previous && (level === 0 || !single)) return t;
  }
}

/* ---------- Coordinates ---------- */
export type Point = { x: number; y: number };
export const coordRange = (level: number) => [
  { min: 0, max: 5 },
  { min: 0, max: 8 },
  { min: -4, max: 4 },
][Math.min(level, 2)];
export function coordTarget(level: number, rng: Rng, previous?: Point): Point {
  const { min, max } = coordRange(level);
  for (;;) {
    const p = { x: int(rng, min, max), y: int(rng, min, max) };
    // In the four-quadrant level, keep most targets off the axes so the signs matter.
    if (level >= 2 && (p.x === 0 || p.y === 0) && rng() < 0.7) continue;
    if (!previous || p.x !== previous.x || p.y !== previous.y) return p;
  }
}
export const samePoint = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
/** Writes (x, y) left to right as in Israeli maths books. */
export const pointLabel = (p: Point) => "(" + p.x + ", " + p.y + ")";

/* ---------- Number bonds ---------- */
export const bondWhole = (level: number) => [5, 10, 20][Math.min(level, 2)];
export type Bond = { whole: number; part: number; missing: number };
export function bondQuestion(level: number, rng: Rng, previous?: number): Bond {
  const whole = bondWhole(level);
  let part = int(rng, level === 2 ? 2 : 0, level === 2 ? 18 : whole);
  if (part === previous) part = (part + 1) % (whole + 1);
  return { whole, part, missing: whole - part };
}
/** Numbers that fall: mostly wrong, sometimes the answer. */
export function bondDecoy(b: Bond, rng: Rng): number {
  const max = b.whole;
  for (;;) {
    const v = int(rng, 0, max);
    if (v !== b.missing) return v;
  }
}

/* ---------- Race: add and subtract ---------- */
export type Sum = { a: number; b: number; op: "+" | "-"; answer: number; choices: number[] };
export function raceProblem(level: number, rng: Rng): Sum {
  let a: number, b: number, op: "+" | "-";
  if (level === 0) {
    op = "+";
    a = int(rng, 0, 9);
    b = int(rng, 1, 10 - a);
  } else if (level === 1) {
    op = rng() < 0.5 ? "+" : "-";
    if (op === "+") { a = int(rng, 2, 18); b = int(rng, 1, 20 - a); }
    else { a = int(rng, 6, 20); b = int(rng, 1, a); }
  } else {
    op = rng() < 0.5 ? "+" : "-";
    if (op === "+") { a = int(rng, 11, 89); b = int(rng, 5, 99 - a); }
    else { a = int(rng, 20, 99); b = int(rng, 5, a - 1); }
  }
  const answer = op === "+" ? a + b : a - b;
  const wrong = nearMisses(rng, answer, 2, level === 2 ? 11 : 2, 0, level === 2 ? [answer + 10, answer - 10] : []);
  return { a, b, op, answer, choices: shuffle(rng, [answer, ...wrong]) };
}
/** Seconds the rival car needs to finish; it gets faster each level. */
export const rivalSeconds = (level: number) => [75, 70, 110][Math.min(level, 2)];
export const RACE_LENGTH = 10;

/* ---------- Times table meteors ---------- */
export type Product = { a: number; b: number; answer: number; decoys: number[] };
export function tableQuestion(level: number, rng: Rng): Product {
  const a = level === 0 ? pick(rng, [2, 5, 10]) : level === 1 ? int(rng, 2, 6) : int(rng, 3, 10);
  const b = level === 0 ? int(rng, 1, 10) : level === 1 ? int(rng, 1, 10) : int(rng, 2, 10);
  const answer = a * b;
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, answer + 1, answer - 1, answer + 10];
  const decoys = nearMisses(rng, answer, 3, 6, 1, shuffle(rng, near).filter((v) => v > 0));
  return { a, b, answer, decoys };
}

/* ---------- Balloon counting ---------- */
/** The numbers to pop, in order. */
export function balloonOrder(level: number): number[] {
  if (level === 0) return [1, 2, 3, 4, 5];
  if (level === 1) return Array.from({ length: 10 }, (_, i) => i + 1);
  return Array.from({ length: 10 }, (_, i) => 10 - i);
}
/** True when `n` is the balloon to pop after `popped` balloons. */
export const nextBalloon = (level: number, popped: number) => balloonOrder(level)[popped];

/* ---------- Fractions ---------- */
export type Fraction = { n: number; d: number };
export const sameValue = (a: Fraction, b: Fraction) => a.n * b.d === b.n * a.d;
export type PizzaOrder = { order: Fraction; pizzas: Fraction[] };
export function pizzaOrder(level: number, rng: Rng): PizzaOrder {
  if (level < 2) {
    const dens = level === 0 ? [2, 3, 4] : [3, 4, 5, 6, 8];
    const d = pick(rng, dens);
    const n = int(rng, 1, d - 1);
    const order = { n, d };
    const pizzas: Fraction[] = [order];
    let guard = 0;
    while (pizzas.length < 3 && guard++ < 300) {
      const dd = pick(rng, dens);
      const nn = int(rng, 1, dd - 1);
      const f = { n: nn, d: dd };
      if (!pizzas.some((p) => sameValue(p, f))) pizzas.push(f);
    }
    return { order, pizzas: shuffle(rng, pizzas) };
  }
  // Equivalent fractions: the order is in lowest terms, the right pizza is cut into more slices.
  const base = pick(rng, [{ n: 1, d: 2 }, { n: 1, d: 3 }, { n: 2, d: 3 }, { n: 1, d: 4 }, { n: 3, d: 4 }]);
  const k = base.d === 2 ? pick(rng, [2, 3, 4]) : 2;
  const right = { n: base.n * k, d: base.d * k };
  const pizzas: Fraction[] = [right];
  let guard = 0;
  while (pizzas.length < 3 && guard++ < 300) {
    const d = right.d;
    const n = int(rng, 1, d - 1);
    const f = { n, d };
    if (!pizzas.some((p) => sameValue(p, f)) && !sameValue(f, base)) pizzas.push(f);
  }
  return { order: base, pizzas: shuffle(rng, pizzas) };
}
export const pizzaSeconds = (level: number) => [14, 12, 14][Math.min(level, 2)];

/* ---------- Pattern train ---------- */
export type Pattern = { cars: string[]; answer: string; choices: string[]; kind: "shapes" | "numbers" };
const TOKENS = ["red-circle", "blue-square", "yellow-triangle", "green-star", "purple-heart"];
const MOTIFS: Record<number, number[][]> = {
  0: [[0, 1]],
  1: [[0, 1, 2], [0, 0, 1], [0, 1, 1]],
};
export function trainPattern(level: number, rng: Rng): Pattern {
  if (level >= 2) {
    // Number patterns: add or subtract the same amount each car.
    const step = pick(rng, [2, 3, 4, 5, 10]);
    const up = rng() < 0.7;
    const start = up ? int(rng, 0, 20) : int(rng, 5 * step, 60);
    const seq = Array.from({ length: 5 }, (_, i) => start + (up ? 1 : -1) * step * i);
    const answer = seq[4];
    const wrong = nearMisses(rng, answer, 2, step, 0, [answer + 1, answer - 1, seq[3]]).filter((v) => v !== answer);
    return {
      kind: "numbers",
      cars: seq.slice(0, 4).map(String),
      answer: String(answer),
      choices: shuffle(rng, [answer, ...wrong.slice(0, 2)]).map(String),
    };
  }
  const motif = pick(rng, MOTIFS[level]);
  const tokens = shuffle(rng, TOKENS).slice(0, 3);
  const len = motif.length * 2 + 1 + (level === 1 && motif.length === 3 ? 0 : 1);
  const seq = Array.from({ length: len + 1 }, (_, i) => tokens[motif[i % motif.length]]);
  const answer = seq[len];
  const distinct = [...new Set(motif.map((m) => tokens[m]))];
  const pool = [...distinct, ...tokens].filter((t, i, a) => a.indexOf(t) === i && t !== answer);
  return { kind: "shapes", cars: seq.slice(0, len), answer, choices: shuffle(rng, [answer, ...pool.slice(0, 2)]) };
}
export const trainSeconds = (level: number) => [15, 15, 15][Math.min(level, 2)];

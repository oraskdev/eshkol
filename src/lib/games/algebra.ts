// Upper primary and middle school games: angles, decimals, percentages, negative numbers, equations and straight lines.
import { int, pick, shuffle, type Rng } from "./rng";

/* ---------- Angles ---------- */
export type AngleKind = "acute" | "right" | "obtuse" | "straight";
export const ANGLE_NAMES: Record<AngleKind, string> = { acute: "חדה", right: "ישרה", obtuse: "קהה", straight: "שטוחה" };
export const ANGLE_RULES: Record<AngleKind, string> = {
  acute: "זווית חדה קטנה מ־90°",
  right: "זווית ישרה היא בדיוק 90°",
  obtuse: "זווית קהה גדולה מ־90° וקטנה מ־180°",
  straight: "זווית שטוחה היא בדיוק 180°",
};
export const angleKind = (deg: number): AngleKind => (deg < 90 ? "acute" : deg === 90 ? "right" : deg < 180 ? "obtuse" : "straight");
/** How far off a turned arm may be: 5° with a labelled protractor, 10° when estimating without labels. */
export const angleTolerance = (level: number) => (level >= 2 ? 10 : 5);
export const angleHit = (level: number, target: number, deg: number) => Math.abs(deg - target) <= angleTolerance(level);

/** Level 0 names the kind of angle; levels 1 and 2 ask for a size in degrees. */
export function angleTarget(level: number, rng: Rng, previous?: number): number {
  for (;;) {
    let a: number;
    if (level === 0) {
      const r = rng();
      a = r < 0.2 ? 90 : r < 0.3 ? 180 : r < 0.65 ? int(rng, 3, 17) * 5 : int(rng, 19, 35) * 5;
    } else if (level === 1) a = int(rng, 2, 16) * 10;
    else a = int(rng, 3, 35) * 5;
    if (a !== previous) return a;
  }
}
/** Arm angle from a pointer position relative to the vertex: 0° points right, 90° straight up, clamped to 0–180 and snapped to 5°. */
export function armAngle(dx: number, dy: number): number {
  let deg = (Math.atan2(-dy, dx) * 180) / Math.PI;
  if (deg < -90) deg = 180;
  else if (deg < 0) deg = 0;
  return Math.round(deg / 5) * 5 + 0; // + 0 turns -0 into 0
}

/* ---------- Decimals on a number line ---------- */
/** Ticks from start/scale to (start + ticks - 1)/scale, labelled every `labelEvery` ticks. */
export type DecimalLine = { start: number; ticks: number; scale: 10 | 100; labelEvery: number; target: number };
export const tickValue = (l: DecimalLine, i: number) => (l.start + i) / l.scale;
export const decimalText = (v: number, scale: 10 | 100) => {
  const s = v.toFixed(scale === 10 ? 1 : 2);
  return s.replace(/\.?0+$/, "") || "0";
};
export function decimalLine(level: number, rng: Rng, previous?: number): DecimalLine {
  for (;;) {
    let l: DecimalLine;
    if (level === 0) l = { start: 0, ticks: 11, scale: 10, labelEvery: 10, target: int(rng, 1, 9) };
    else if (level === 1) {
      let t = int(rng, 1, 29);
      if (t % 10 === 0) t += int(rng, 1, 9);
      l = { start: 0, ticks: 31, scale: 10, labelEvery: 10, target: t };
    } else {
      const start = int(rng, 1, 49) * 10; // from 0.1 to 4.9, zoomed to hundredths
      l = { start, ticks: 11, scale: 100, labelEvery: 10, target: pick(rng, [1, 2, 3, 4, 6, 7, 8, 9]) };
    }
    if (tickValue(l, l.target) !== previous) return l;
  }
}
export const decimalSeconds = (level: number) => [12, 12, 14][Math.min(level, 2)];

/* ---------- Percentages ---------- */
export type Sale = { price: number; pct: number; ask: "pay" | "save"; answer: number; choices: number[] };
export const salePay = (price: number, pct: number) => price - (price * pct) / 100;
export const saleSave = (price: number, pct: number) => (price * pct) / 100;

/** Prices and percentages are chosen so that every answer is a whole number of shekels. */
export function saleQuestion(level: number, rng: Rng, previous?: string): Sale {
  for (;;) {
    let price: number, pct: number;
    if (level === 0) { price = int(rng, 1, 10) * 20; pct = pick(rng, [50, 25, 10]); }
    else if (level === 1) { price = int(rng, 3, 30) * 10; pct = int(rng, 1, 9) * 10; }
    else { price = int(rng, 2, 20) * 20; pct = int(rng, 1, 15) * 5; }
    const ask = level === 0 || rng() < 0.65 ? "pay" : "save";
    const answer = ask === "pay" ? salePay(price, pct) : saleSave(price, pct);
    if (price + ":" + pct + ask === previous) continue;
    const near = [
      ask === "pay" ? saleSave(price, pct) : salePay(price, pct),
      ask === "pay" ? price - pct : pct,
      ask === "pay" ? salePay(price, pct + 10) : saleSave(price, pct + 10),
      ask === "pay" ? salePay(price, Math.max(0, pct - 10)) : saleSave(price, Math.max(0, pct - 10)),
      answer + 10, answer - 10,
    ];
    const wrong: number[] = [];
    for (const v of near) if (Number.isInteger(v) && v > 0 && v !== answer && v !== price && !wrong.includes(v)) wrong.push(v);
    if (wrong.length < 2) continue;
    return { price, pct, ask, answer, choices: shuffle(rng, [answer, ...shuffle(rng, wrong.slice(0, 4)).slice(0, 2)]) };
  }
}
export const saleKey = (s: Sale) => s.price + ":" + s.pct + s.ask;

/* ---------- Negative numbers ---------- */
export const FLOOR_MIN = -10;
export const FLOOR_MAX = 10;
/** Signed numbers with a true minus sign and brackets around negatives inside an expression. */
export const signed = (n: number, brackets = false) => (n < 0 ? (brackets ? "(−" + -n + ")" : "−" + -n) : String(n));
export type FloorTask = { start: number; text: string; expr?: string; answer: number };

export function floorTask(level: number, rng: Rng, previous?: number): FloorTask {
  for (;;) {
    let t: FloorTask;
    if (level === 0) {
      const start = int(rng, -5, 5);
      const d = int(rng, 1, 7) * (rng() < 0.5 ? -1 : 1);
      t = { start, answer: start + d, text: "אתם בקומה " + signed(start) + ". " + (Math.abs(d) === 1 ? (d > 0 ? "עלו" : "רדו") + " קומה אחת." : (d > 0 ? "עלו " + d : "רדו " + -d) + " קומות.") };
    } else if (level === 1) {
      const a = int(rng, -9, 9), b = int(rng, 1, 9) * (rng() < 0.5 ? -1 : 1);
      const minus = rng() < 0.5;
      const answer = minus ? a - b : a + b;
      t = { start: a, answer, text: "לאיזו קומה מגיעים?", expr: signed(a) + (minus ? " − " : " + ") + signed(b, true) };
    } else {
      // Subtracting a negative, and adding a negative, written with brackets.
      const a = int(rng, -8, 8), b = -int(rng, 1, 9);
      const minus = rng() < 0.6;
      const answer = minus ? a - b : a + b;
      t = { start: a, answer, text: "לאיזו קומה מגיעים?", expr: signed(a) + (minus ? " − " : " + ") + signed(b, true) };
    }
    if (t.answer >= FLOOR_MIN && t.answer <= FLOOR_MAX && t.answer !== t.start && t.answer !== previous) return t;
  }
}
export const floorSeconds = (level: number) => [14, 14, 16][Math.min(level, 2)];

/* ---------- Equations on a balance ---------- */
export type Side = { x: number; c: number };
export type Equation = { left: Side; right: Side };
export type Step = { op: "+" | "−" | "÷" | "×"; n: number; x: boolean; both: boolean };
export type EquationTask = { eq: Equation; solution: number };

const term = (coef: number) => (coef === 1 ? "x" : coef === -1 ? "−x" : signed(coef) + "x");
export function sideText(s: Side) {
  if (s.x === 0) return signed(s.c);
  if (s.c === 0) return term(s.x);
  return term(s.x) + (s.c > 0 ? " + " + s.c : " − " + -s.c);
}
export const equationText = (e: Equation) => sideText(e.left) + " = " + sideText(e.right);
export const isSolved = (e: Equation) => e.left.x === 1 && e.left.c === 0 && e.right.x === 0;
export const stepText = (s: Step) => s.op + (s.x ? (s.n === 1 ? "x" : s.n + "x") : String(s.n)) + (s.both ? " משני הצדדים" : " רק בצד אחד");
export const sameStep = (a: Step, b: Step) => a.op === b.op && a.n === b.n && a.x === b.x && a.both === b.both;

export function equationTask(level: number, rng: Rng): EquationTask {
  const x = level === 2 ? int(rng, -5, 10) : int(rng, 1, 12);
  if (level === 0) {
    if (rng() < 0.5) { const b = int(rng, 1, 15); return { solution: x, eq: { left: { x: 1, c: b }, right: { x: 0, c: x + b } } }; }
    const a = int(rng, 2, 6), sx = int(rng, 1, 10);
    return { solution: sx, eq: { left: { x: a, c: 0 }, right: { x: 0, c: a * sx } } };
  }
  if (level === 1) {
    const a = int(rng, 2, 6), b = int(rng, 1, 12), sx = int(rng, 1, 10);
    return { solution: sx, eq: { left: { x: a, c: b }, right: { x: 0, c: a * sx + b } } };
  }
  const c = int(rng, 1, 4), a = c + int(rng, 1, 4);
  let b = int(rng, -9, 12);
  if (b === 0) b = 3;
  return { solution: x, eq: { left: { x: a, c: b }, right: { x: c, c: (a - c) * x + b } } };
}

/** The next step that brings x closer to being alone: x terms to the left, numbers to the right, then divide. */
export function nextStep(e: Equation): Step | null {
  if (isSolved(e)) return null;
  if (e.right.x !== 0) return { op: e.right.x > 0 ? "−" : "+", n: Math.abs(e.right.x), x: true, both: true };
  if (e.left.c !== 0) return { op: e.left.c > 0 ? "−" : "+", n: Math.abs(e.left.c), x: false, both: true };
  return { op: "÷", n: e.left.x, x: false, both: true };
}

export function applyStep(e: Equation, s: Step): Equation {
  const f = (side: Side): Side => {
    const v = s.x ? { x: s.n, c: 0 } : { x: 0, c: s.n };
    if (s.op === "+") return { x: side.x + v.x, c: side.c + v.c };
    if (s.op === "−") return { x: side.x - v.x, c: side.c - v.c };
    if (s.op === "÷") return { x: side.x / s.n, c: side.c / s.n };
    return { x: side.x * s.n, c: side.c * s.n };
  };
  return { left: f(e.left), right: f(e.right) };
}

/** The right step and two that break the balance or move away from the goal. */
export function stepChoices(e: Equation, rng: Rng): Step[] {
  const right = nextStep(e);
  if (!right) return [];
  const flip: Step["op"] = right.op === "−" ? "+" : right.op === "+" ? "−" : "×";
  const wrong: Step[] = [{ ...right, both: false }, { ...right, op: flip }];
  return shuffle(rng, [right, ...wrong]);
}
export const equationSeconds = (level: number) => [100, 120, 150][Math.min(level, 2)];

/* ---------- Straight lines y = mx + b ---------- */
export type Slope = { n: number; d: number };
export const slopeValue = (s: Slope) => s.n / s.d;
export const SLOPES: Slope[][] = [
  [-3, -2, -1, 1, 2, 3].map((n) => ({ n, d: 1 })),
  [-3, -2, -1, 0, 1, 2, 3].map((n) => ({ n, d: 1 })),
  [[-3, 1], [-2, 1], [-3, 2], [-1, 1], [-2, 3], [-1, 2], [-1, 3], [0, 1], [1, 3], [1, 2], [2, 3], [1, 1], [3, 2], [2, 1], [3, 1]].map(([n, d]) => ({ n, d })),
];
export const GRID = 6;
export type Pt = { x: number; y: number };
export type LineTask = { slope: number; b: number; points: [Pt, Pt] };
export const lineY = (slope: Slope, b: number, x: number) => (slope.n * x) / slope.d + b;
export const slopeText = (s: Slope) => (s.d === 1 ? signed(s.n) : (s.n < 0 ? "−" : "") + Math.abs(s.n) + "/" + s.d);
export function lineText(s: Slope, b: number) {
  const m = s.n === 0 ? "" : s.d === 1 && Math.abs(s.n) === 1 ? (s.n < 0 ? "−x" : "x") : slopeText(s) + "x";
  if (!m) return "y = " + signed(b);
  return "y = " + m + (b === 0 ? "" : b > 0 ? " + " + b : " − " + -b);
}
/** Two whole-number targets on the grid, both on one line from the level's slope list. */
export function lineTask(level: number, rng: Rng, previous?: string): LineTask {
  const slopes = SLOPES[Math.min(level, 2)];
  for (;;) {
    const si = int(rng, 0, slopes.length - 1);
    const s = slopes[si];
    const b = level === 0 ? 0 : int(rng, -4, 4);
    const xs = Array.from({ length: GRID * 2 + 1 }, (_, i) => i - GRID).filter((x) => x % s.d === 0 && Math.abs(lineY(s, b, x)) <= GRID - 1);
    const pool = level === 0 ? xs.filter((x) => x !== 0) : xs;
    if (pool.length < (level === 0 ? 1 : 2)) continue;
    const [x1, x2] = shuffle(rng, pool);
    const points: [Pt, Pt] = level === 0 ? [{ x: 0, y: 0 }, { x: x1, y: lineY(s, b, x1) }] : [{ x: x1, y: lineY(s, b, x1) }, { x: x2, y: lineY(s, b, x2) }];
    const key = si + ":" + b;
    if (key !== previous && Math.abs(points[0].x - points[1].x) >= 2) return { slope: si, b, points };
  }
}
/** True when the line goes through both targets. */
export const lineHits = (slope: Slope, b: number, points: Pt[]) => points.every((p) => Math.abs(lineY(slope, b, p.x) - p.y) < 1e-9);
export const lineSeconds = (level: number) => [25, 25, 30][Math.min(level, 2)];

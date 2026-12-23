// Upper primary and middle school games: angles, decimals, percentages, negative numbers, equations and straight lines.
import { int, pick, sample, shuffle, type Rng } from "./rng";

/** Wraps a number or an expression so it reads left to right inside Hebrew text: "−3", not "3−". */
export const ltr = (s: string | number) => "\u2066" + s + "\u2069";

/**
 * Draws until the key is new for this run and differs from the previous one. A repeat is allowed
 * only when the pool has run out, so the generator never hangs.
 */
function fresh<T>(make: () => T | null, key: (t: T) => string, previous?: string, used?: ReadonlySet<string>): T {
  let last: T | null = null;
  for (let i = 0; i < 900; i++) {
    const t = make();
    if (!t) continue;
    last = t;
    const k = key(t);
    if (k === previous && i < 800) continue;
    if (used?.has(k) && i < 600) continue;
    return t;
  }
  if (!last) throw new Error("no question could be generated");
  return last;
}
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);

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

/** One question: the size of the angle and, in the naming level, how far the whole drawing is turned. */
export type AngleShot = { deg: number; rot: number };
export const ANGLE_TURNS = steps(0, 330, 30);
/**
 * The angles of one level run, dealt from the end of the list. No size comes twice.
 * Level 0 names the kind: sizes that the eye can tell apart (nothing within 15° of a right or a straight
 * angle except the angle itself), each drawing turned differently so a right angle is not always an upright L.
 * The right angle and the straight angle come once each, among the first ten angles dealt; the other
 * eleven are six acute and five obtuse sizes, all different.
 * Levels 1 and 2 ask for a size in degrees.
 */
export function angleDeck(level: number, rng: Rng): AngleShot[] {
  if (level === 0) {
    const turns = shuffle(rng, ANGLE_TURNS);
    const acute = sample(rng, steps(15, 75, 5), 6), obtuse = sample(rng, steps(105, 160, 5), 5);
    const opening = shuffle(rng, [90, 180, ...acute.slice(0, 4), ...obtuse.slice(0, 4)]);
    const spare = shuffle(rng, [...acute.slice(4), ...obtuse.slice(4)]);
    return [...spare, ...opening].map((deg, i) => ({ deg, rot: turns[i % turns.length] }));
  }
  return shuffle(rng, level === 1 ? steps(20, 160, 10) : steps(15, 165, 5)).map((deg) => ({ deg, rot: 0 }));
}
/** One angle for the level, different from the previous one. */
export function angleTarget(level: number, rng: Rng, previous?: number): number {
  return angleDeck(level, rng).find((a) => a.deg !== previous)!.deg;
}
/** The gap in degrees between two balloons on the arc. */
export const BALLOON_GAP = 20;
/**
 * Balloons that are not the target. They are never closer than 20° to the target or to each other,
 * and one of them is a near neighbour, so the player has to read the angle and not just pick any balloon.
 */
export function angleDecoys(level: number, target: number, rng: Rng, count = 3): number[] {
  const pool = steps(10, 170, level === 1 ? 10 : 5);
  const out: number[] = [];
  const far = (a: number) => Math.abs(a - target) >= BALLOON_GAP && out.every((o) => Math.abs(o - a) >= BALLOON_GAP);
  const near = shuffle(rng, pool.filter((a) => far(a) && Math.abs(a - target) <= BALLOON_GAP + 10));
  if (near.length) out.push(near[0]);
  for (const a of shuffle(rng, pool)) if (out.length < count && far(a)) out.push(a);
  return out;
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
export const decimalKey = (l: DecimalLine) => String(tickValue(l, l.target));
/**
 * Level 0: tenths on a line of one unit (0–1, 1–2 … 4–5). Level 1: tenths on a line of two units.
 * Level 2: zoomed to hundredths. A target is never asked twice in one run.
 */
export function decimalLine(level: number, rng: Rng, previous?: number, used?: ReadonlySet<string>): DecimalLine {
  return fresh<DecimalLine>(() => {
    if (level === 0) return { start: int(rng, 0, 4) * 10, ticks: 11, scale: 10, labelEvery: 10, target: int(rng, 1, 9) };
    if (level === 1) return { start: int(rng, 0, 7) * 10, ticks: 21, scale: 10, labelEvery: 10, target: pick(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19]) };
    // from 0.1 to 4.9, zoomed to hundredths
    return { start: int(rng, 1, 49) * 10, ticks: 11, scale: 100, labelEvery: 10, target: pick(rng, [1, 2, 3, 4, 6, 7, 8, 9]) };
  }, decimalKey, previous === undefined ? undefined : String(previous), used);
}
export const decimalSeconds = (level: number) => [14, 16, 16][Math.min(level, 2)];

/* ---------- Percentages ---------- */
/** Things on sale with a price range that fits them. Prices are multiples of `step`. */
export const SALE_ITEMS: { name: string; min: number; max: number; step: number }[] = [
  { name: "ספר", min: 40, max: 100, step: 10 },
  { name: "כדורגל", min: 40, max: 120, step: 10 },
  { name: "אוזניות", min: 60, max: 300, step: 20 },
  { name: "תיק גב", min: 80, max: 240, step: 20 },
  { name: "נעלי ספורט", min: 120, max: 400, step: 20 },
  { name: "אופניים", min: 400, max: 1200, step: 100 },
  { name: "מחשב נייד", min: 1800, max: 4000, step: 200 },
];
export type Sale = { item: number; price: number; pct: number; ask: "pay" | "save"; answer: number; choices: number[] };
export const salePay = (price: number, pct: number) => price - (price * pct) / 100;
export const saleSave = (price: number, pct: number) => (price * pct) / 100;
export const saleKey = (s: Sale) => s.price + ":" + s.pct + s.ask;

/**
 * Prices and percentages are chosen so that every answer is a whole number of shekels, and the price
 * fits the product. The easy level sells only the cheaper things.
 */
export function saleQuestion(level: number, rng: Rng, previous?: string, used?: ReadonlySet<string>, lastItem?: number): Sale {
  return fresh<Sale>(() => {
    const item = int(rng, 0, level === 0 ? 4 : SALE_ITEMS.length - 1);
    if (item === lastItem) return null;
    const it = SALE_ITEMS[item];
    const step = level === 1 ? it.step : Math.max(it.step, 20);
    const price = int(rng, Math.ceil(it.min / step), Math.floor(it.max / step)) * step;
    const pct = level === 0 ? pick(rng, [50, 25, 10]) : level === 1 ? int(rng, 1, 9) * 10 : int(rng, 1, 15) * 5;
    const ask = level === 0 || rng() < 0.65 ? "pay" : "save";
    const answer = ask === "pay" ? salePay(price, pct) : saleSave(price, pct);
    const near = [
      ask === "pay" ? saleSave(price, pct) : salePay(price, pct),
      ask === "pay" ? price - pct : pct,
      ask === "pay" ? salePay(price, pct + 10) : saleSave(price, pct + 10),
      ask === "pay" ? salePay(price, Math.max(0, pct - 10)) : saleSave(price, Math.max(0, pct - 10)),
      answer + step, answer - step,
    ];
    const wrong: number[] = [];
    for (const v of near) if (Number.isInteger(v) && v > 0 && v !== answer && v !== price && !wrong.includes(v)) wrong.push(v);
    if (wrong.length < 2) return null;
    return { item, price, pct, ask, answer, choices: shuffle(rng, [answer, ...shuffle(rng, wrong.slice(0, 4)).slice(0, 2)]) };
  }, saleKey, previous, used);
}
/** The worked answer: "25% מ־80 הם 20 ₪, לכן משלמים 60 ₪". */
export function saleWhy(s: Sale): string {
  const save = saleSave(s.price, s.pct), n = (v: number) => v.toLocaleString("en-US");
  return s.pct + "% מ־" + n(s.price) + " הם " + n(save) + " ₪, לכן " + (s.ask === "pay" ? "משלמים " + n(salePay(s.price, s.pct)) : "חוסכים " + n(save)) + " ₪";
}

/* ---------- Negative numbers ---------- */
export const FLOOR_MIN = -10;
export const FLOOR_MAX = 10;
/** Signed numbers with a true minus sign and brackets around negatives inside an expression. */
export const signed = (n: number, brackets = false) => (n < 0 ? (brackets ? "(−" + -n + ")" : "−" + -n) : String(n));
export type FloorTask = { start: number; text: string; expr?: string; answer: number };
export const floorKey = (t: FloorTask) => t.start + "|" + (t.expr ?? t.answer);

/** A task is never asked twice in one run, and two tasks in a row never end on the same floor. */
export function floorTask(level: number, rng: Rng, previous?: number, used?: ReadonlySet<string>): FloorTask {
  return fresh<FloorTask>(() => {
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
    return t.answer >= FLOOR_MIN && t.answer <= FLOOR_MAX && t.answer !== t.start && t.answer !== previous ? t : null;
  }, floorKey, undefined, used);
}
/** Why the lift ends where it does, for the message after a mistake. */
export function floorWhy(t: FloorTask): string {
  if (t.expr) return ltr(t.expr + " = " + signed(t.answer)) + ", לכן מגיעים לקומה " + ltr(signed(t.answer));
  const d = t.answer - t.start;
  return "מקומה " + ltr(signed(t.start)) + (d > 0 ? " עולים " : " יורדים ") + Math.abs(d) + " ומגיעים לקומה " + ltr(signed(t.answer));
}
export const floorSeconds = (level: number) => [20, 22, 25][Math.min(level, 2)];

/* ---------- Equations on a balance ---------- */
export type Side = { x: number; c: number };
export type Equation = { left: Side; right: Side };
/** A step is always done to both sides, so `both` is true for every step the game offers. */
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
/** The step as it is written on its button: "− 4", "+ 2x", "÷ 3". */
export const stepLabel = (s: Step) => s.op + " " + (s.x ? term(s.n) : String(s.n));
/** The step in words, for screen readers. */
export const stepText = (s: Step) => {
  const what = s.x ? term(s.n) : String(s.n);
  return s.op === "+" ? "מוסיפים " + what + " לשני הצדדים" : s.op === "−" ? "מחסרים " + what + " משני הצדדים" : (s.op === "÷" ? "מחלקים" : "כופלים") + " את שני הצדדים ב־" + what;
};
export const sameStep = (a: Step, b: Step) => a.op === b.op && a.n === b.n && a.x === b.x && a.both === b.both;

/** An equation that was not asked yet in this run (`used` holds the texts of the earlier ones). */
export function equationTask(level: number, rng: Rng, used?: ReadonlySet<string>): EquationTask {
  return fresh<EquationTask>(() => {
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
  }, (t) => equationText(t.eq), undefined, used);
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

/**
 * The right step and two believable wrong ones, all done to both sides: the right number with the
 * wrong operation, and the right operation with a wrong number. A wrong option is never a step that
 * would also lead to the solution (such as dividing first, or moving the number before the x).
 */
export function stepChoices(e: Equation, rng: Rng): Step[] {
  const right = nextStep(e);
  if (!right) return [];
  const mk = (op: Step["op"], n: number, x = false): Step => ({ op, n, x, both: true });
  const wrong: Step[] = [];
  const add = (s: Step) => { if (s.n > 0 && !sameStep(s, right) && !wrong.some((w) => sameStep(w, s))) wrong.push(s); };
  const flip: Step["op"] = right.op === "−" ? "+" : "−";
  if (right.op === "÷") {
    // The coefficient with the wrong operation: taking 3 away from 3x, or multiplying by it again.
    add(mk("−", right.n));
    add(mk("×", right.n));
  } else if (right.x) {
    add(mk(flip, right.n, true));
    // The number without its x, unless that happens to be a useful step of its own.
    if (right.n !== Math.abs(e.left.c) && right.n !== Math.abs(e.right.c)) add(mk(right.op, right.n));
    for (const k of [right.n + 1, right.n - 1, right.n + 2]) if (k !== Math.abs(e.left.x)) add(mk(right.op, k, true));
  } else {
    add(mk(flip, right.n));
    for (const k of [Math.abs(e.right.c), Math.abs(e.left.x) > 1 ? Math.abs(e.left.x) : 0, right.n + 1, right.n + 2]) add(mk(right.op, k));
  }
  return shuffle(rng, [right, wrong[0], wrong[1]]);
}
/** Why the right step is the right one: "כדי לבטל +3 מחסרים 3 משני הצדדים". */
export function stepWhy(e: Equation): string {
  const s = nextStep(e);
  if (!s) return "";
  if (s.op === "÷") return ltr(term(e.left.x)) + " זה " + s.n + " כפול x. כדי לבטל את הכפל מחלקים את שני הצדדים ב־" + s.n;
  const act = s.op === "−" ? "מחסרים " : "מוסיפים ", where = s.op === "−" ? " משני הצדדים" : " לשני הצדדים";
  if (s.x) return "כדי ש־x יהיה רק בצד אחד " + act + ltr(term(s.n)) + where;
  return "כדי לבטל " + ltr((s.op === "−" ? "+" : "−") + s.n) + " " + act + s.n + where;
}

/** After the last step x stands alone and the other side is still an exercise, such as 12 − 5 or 15 ÷ 3. */
export type ValueAsk = { text: string; answer: number; choices: number[] };
/** The exercise that gives x when the next step is the last one; null when more steps are needed. */
export function valueAsk(e: Equation, rng: Rng): ValueAsk | null {
  const s = nextStep(e);
  if (!s || s.x) return null;
  const done = applyStep(e, s);
  if (!isSolved(done)) return null;
  const c = e.right.c, answer = done.right.c;
  // The classic slip is the opposite operation: 12 + 5 for 12 − 5, and 15 − 3 for 15 ÷ 3.
  const slip = s.op === "−" ? c + s.n : c - s.n;
  const wrong: number[] = [];
  for (const v of [slip, ...shuffle(rng, [answer + 1, answer - 1, answer + 2, answer - 2]), answer + 3]) if (v !== answer && !wrong.includes(v)) wrong.push(v);
  return { text: signed(c) + " " + s.op + " " + s.n, answer, choices: shuffle(rng, [answer, wrong[0], wrong[1]]) };
}
export const valueWhy = (v: ValueAsk) => ltr(v.text + " = " + signed(v.answer)) + ", ולכן " + ltr("x = " + signed(v.answer));
export const equationSeconds = (level: number) => [120, 150, 180][Math.min(level, 2)];

/* ---------- Straight lines y = mx + b ---------- */
export type Slope = { n: number; d: number };
export const slopeValue = (s: Slope) => s.n / s.d;
export const SLOPES: Slope[][] = [
  [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((n) => ({ n, d: 1 })),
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
export const lineKey = (t: LineTask) => t.slope + ":" + t.b;
/**
 * Two whole-number targets on the grid, both on one line from the level's slope list.
 * Level 0 always goes through the origin, with eleven slopes from −5 to 5. A line is not asked twice in one run.
 */
export function lineTask(level: number, rng: Rng, previous?: string, used?: ReadonlySet<string>): LineTask {
  const slopes = SLOPES[Math.min(level, 2)];
  return fresh<LineTask>(() => {
    const si = int(rng, 0, slopes.length - 1);
    const s = slopes[si];
    const b = level === 0 ? 0 : int(rng, -4, 4);
    const xs = Array.from({ length: GRID * 2 + 1 }, (_, i) => i - GRID).filter((x) => x % s.d === 0 && Math.abs(lineY(s, b, x)) <= GRID - 1);
    const pool = level === 0 ? xs.filter((x) => x !== 0) : xs;
    if (pool.length < (level === 0 ? 1 : 2)) return null;
    const [x1, x2] = shuffle(rng, pool);
    const points: [Pt, Pt] = level === 0 ? [{ x: 0, y: 0 }, { x: x1, y: lineY(s, b, x1) }] : [{ x: x1, y: lineY(s, b, x1) }, { x: x2, y: lineY(s, b, x2) }];
    return Math.abs(points[0].x - points[1].x) >= (level === 0 ? 1 : 2) ? { slope: si, b, points } : null;
  }, lineKey, previous, used);
}
/** True when the line goes through both targets. */
export const lineHits = (slope: Slope, b: number, points: Pt[]) => points.every((p) => Math.abs(lineY(slope, b, p.x) - p.y) < 1e-9);
export const pointText = (p: Pt) => "(" + signed(p.x) + ", " + signed(p.y) + ")";
export const lineSeconds = (level: number) => [25, 25, 30][Math.min(level, 2)];

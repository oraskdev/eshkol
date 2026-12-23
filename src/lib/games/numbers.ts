// Question generators and answer checks for the number games.
import { int, nearMisses, pick, shuffle, type Rng } from "./rng";

/* ---------- Shared ---------- */
/**
 * Wraps a question generator so one level run never gets the same question twice.
 * Repeats can only start again once the generator has nothing new left.
 */
export function noRepeat<T>(make: () => T, key: (t: T) => string): () => T {
  const used = new Set<string>();
  return () => {
    let t = make();
    for (let i = 0; i < 300 && used.has(key(t)); i++) t = make();
    if (used.has(key(t))) used.clear();
    used.add(key(t));
    return t;
  };
}
/** Keeps a point or a negative number left to right inside a Hebrew sentence (messages are plain text). */
export const ltr = (s: string | number) => "\u2066" + s + "\u2069";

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
/** Codes for one run: every code is new until all the codes of the level were used. */
export const vaultMaker = (level: number, rng: Rng) => noRepeat(() => vaultTarget(level, rng), String);
/** The switch values that make a code, biggest first: 13 is 8, 4 and 1. */
export const bitsParts = (code: number) =>
  Array.from({ length: 8 }, (_, i) => 2 ** (7 - i)).filter((v) => (code & v) !== 0);
/** Switch moves allowed per vault: enough to fix two slips, too few to flip switches at random. */
export const vaultMoves = (level: number) => vaultBits(level) + 4;

/* ---------- Coordinates ---------- */
export type Point = { x: number; y: number };
// At most eight grid lines each way, so a whole grid cell is a finger-sized target on a phone.
export const coordRange = (level: number) => [
  { min: 0, max: 5 },
  { min: 0, max: 7 },
  { min: -3, max: 3 },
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
/** Targets for one run: no point is asked twice. */
export const coordMaker = (level: number, rng: Rng) => noRepeat(() => coordTarget(level, rng), pointLabel);

/* ---------- Number bonds ---------- */
/** The wholes of a level. The easy level mixes three small wholes so ten rounds are ten different questions. */
export const bondWholes = (level: number) => [[4, 5, 6], [10], [20]][Math.min(level, 2)];
export const bondWhole = (level: number) => Math.max(...bondWholes(level));
export type Bond = { whole: number; part: number; missing: number };
export function bondQuestion(level: number, rng: Rng): Bond {
  const whole = pick(rng, bondWholes(level));
  const part = int(rng, level === 2 ? 2 : 0, level === 2 ? 18 : whole);
  return { whole, part, missing: whole - part };
}
/** Questions for one run: no question comes twice. */
export const bondMaker = (level: number, rng: Rng) => noRepeat(() => bondQuestion(level, rng), (b) => b.whole + ":" + b.part);
/** Numbers that fall: mostly wrong, sometimes the answer. */
export function bondDecoy(b: Bond, rng: Rng): number {
  const max = b.whole;
  for (;;) {
    const v = int(rng, 0, max);
    if (v !== b.missing) return v;
  }
}
/** Falling numbers use fixed lanes (x in % of the field), far enough apart that two never touch. */
export const LANES = [12, 31, 50, 69, 88];
/** A new number waits until the one before it in the same lane has fallen this far (% of the field). */
export const BOND_GAP = 20;
export type Drop = { lane: number; y: number; n: number };
/** The next falling number and its lane, or null while every lane is still busy at the top. */
export function bondSpawn(b: Bond, live: readonly Drop[], answer: boolean, rng: Rng): { lane: number; n: number } | null {
  const free = LANES.map((_, i) => i).filter((i) => !live.some((d) => d.lane === i && d.y < BOND_GAP));
  if (!free.length) return null;
  return { lane: pick(rng, free), n: answer ? b.missing : bondDecoy(b, rng) };
}

/* ---------- Race: add and subtract ---------- */
export type Sum = { a: number; b: number; op: "+" | "-"; answer: number; choices: number[] };
export function raceProblem(level: number, rng: Rng): Sum {
  let a: number, b: number, op: "+" | "-";
  if (level === 0) {
    op = "+";
    a = int(rng, 1, 9);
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
  // Up to 100 the slips are a wrong ten or a wrong unit, on either side, so the answer is not always the middle choice.
  const sign = () => (rng() < 0.5 ? -1 : 1);
  const wrong = level === 2
    ? [answer + 10 * sign(), answer + int(rng, 1, 2) * sign()].map((v) => (v < 0 ? answer + (answer - v) : v))
    : nearMisses(rng, answer, 2, 2, 0);
  return { a, b, op, answer, choices: shuffle(rng, [answer, ...wrong]) };
}
/** Problems for one race: no problem comes twice. */
export const raceMaker = (level: number, rng: Rng) => noRepeat(() => raceProblem(level, rng), (s) => s.a + s.op + s.b);
/** "7 ועוד 5 הם 12": the problem and its answer in words, safe inside right-to-left text. */
export const sumWords = (s: Pick<Sum, "a" | "b" | "op" | "answer">) =>
  s.a + (s.op === "+" ? " ועוד " : " פחות ") + s.b + " הם " + s.answer;
/** Seconds the rival car needs to finish when the player makes no mistakes. */
export const rivalSeconds = (level: number) => [85, 85, 115][Math.min(level, 2)];
export const RACE_LENGTH = 10;
/** Stations the rival jumps ahead on every wrong answer, so guessing loses the race. */
export const RACE_PENALTY = 1.5;
/** Seconds the player waits after a wrong answer while the right one is shown. */
export const RACE_STALL = 1.6;
/** Right answers in a row that earn a turbo, and the seconds the rival stands still for it. */
export const RACE_TURBO_EVERY = 3;
export const RACE_TURBO_HOLD = 4;
/** `hold` is the time the rival still stands still after a turbo. */
export type Race = { me: number; rival: number; streak: number; hold: number };
export const newRace = (): Race => ({ me: 0, rival: 0, streak: 0, hold: 0 });
/** The rival drives on for `dt` seconds. */
export function raceDrive(r: Race, level: number, dt: number): Race {
  const hold = Math.max(0, r.hold - dt);
  const moving = Math.max(0, dt - r.hold);
  return { ...r, hold, rival: Math.min(RACE_LENGTH, r.rival + (RACE_LENGTH / rivalSeconds(level)) * moving) };
}
/** One answer: a right one moves the player a station, a wrong one sends the rival ahead. */
export function raceAnswer(r: Race, right: boolean): Race & { turbo: boolean } {
  if (!right) return { ...r, streak: 0, rival: Math.min(RACE_LENGTH, r.rival + RACE_PENALTY), turbo: false };
  const streak = r.streak + 1;
  const turbo = streak % RACE_TURBO_EVERY === 0;
  return { ...r, me: r.me + 1, streak, hold: turbo ? r.hold + RACE_TURBO_HOLD : r.hold, turbo };
}

/* ---------- Times table meteors ---------- */
/** `wave` is the order of the four meteors from left to right: the answer and the decoys, mixed. */
export type Product = { a: number; b: number; answer: number; decoys: number[]; wave: number[] };
export function tableQuestion(level: number, rng: Rng): Product {
  const a = level === 0 ? pick(rng, [2, 5, 10]) : level === 1 ? int(rng, 2, 6) : int(rng, 3, 10);
  const b = level === 0 ? int(rng, 1, 10) : level === 1 ? int(rng, 1, 10) : int(rng, 2, 10);
  const answer = a * b;
  const near = [a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, answer + 1, answer - 1, answer + 10];
  const decoys = nearMisses(rng, answer, 3, 6, 1, shuffle(rng, near).filter((v) => v > 0));
  return { a, b, answer, decoys, wave: shuffle(rng, [answer, ...decoys]) };
}
/** Questions for one run: no pair of factors comes twice, in either order. */
export const tableMaker = (level: number, rng: Rng) =>
  noRepeat(() => tableQuestion(level, rng), (q) => Math.min(q.a, q.b) + "x" + Math.max(q.a, q.b));
/** Where a meteor appears (just inside the top of the field) and where it lands on the city, in % of the field. */
export const METEOR_START = 9;
export const METEOR_LAND = 91;
/** Falling speed in % of the field per second: the easy level lands in about 10 seconds. */
export const meteorSpeed = (level: number, round: number) =>
  [8, 9.5, 11][Math.min(level, 2)] + round * [0.1, 0.2, 0.25][Math.min(level, 2)];
/** Four columns, in % of the field, wide enough apart that meteors never overlap on a 320px phone. */
export const METEOR_SLOTS = [14, 38, 62, 86];

/* ---------- Balloon counting ---------- */
/** The classic counting order of each level; it is the first round of a run. */
export function balloonOrder(level: number): number[] {
  if (level === 0) return [1, 2, 3, 4, 5];
  if (level === 1) return Array.from({ length: 10 }, (_, i) => i + 1);
  return Array.from({ length: 10 }, (_, i) => 10 - i);
}
/** One counting round: the numbers to pop in order, the jump between them and numbers that only distract. */
export type BalloonRound = { seq: number[]; step: number; extras: number[] };
function countFrom(start: number, step: number, length: number): BalloonRound {
  const seq = Array.from({ length }, (_, i) => start + step * i);
  const past = [1, 2].map((k) => seq[length - 1] + step * k);
  const before = [1, 2].map((k) => start - step * k);
  return { seq, step, extras: [...past, ...before].filter((v) => v >= 0).slice(0, 3) };
}
/** The three rounds of a run. Each one is a different count: another start, jumps of two, counting back. */
export function balloonRounds(level: number, rng: Rng): BalloonRound[] {
  const first = balloonOrder(level);
  const classic = countFrom(first[0], first[1] - first[0], first.length);
  if (level === 0) return [classic, countFrom(int(rng, 2, 4), 1, 5), countFrom(int(rng, 5, 6), 1, 5)];
  if (level === 1) return [classic, countFrom(pick(rng, [1, 2]), 2, 10), countFrom(int(rng, 6, 11), 1, 10)];
  return [classic, countFrom(int(rng, 15, 20), -1, 10), countFrom(pick(rng, [19, 20]), -2, 10)];
}
/** The rule of a round in words. */
export const balloonRule = (r: BalloonRound) =>
  (r.step > 0 ? "סופרים קדימה" : "סופרים לאחור") + (Math.abs(r.step) === 1 ? "" : " בקפיצות של " + Math.abs(r.step));
/**
 * The next balloon to release. Each lane holds one balloon and each number floats once, so balloons
 * never overlap and a tap can only mean one number. The number to pop next always gets the first free lane.
 */
export function balloonSpawn(r: BalloonRound, popped: number, live: readonly { lane: number; n: number }[], rng: Rng): { lane: number; n: number } | null {
  const free = LANES.map((_, i) => i).filter((i) => !live.some((b) => b.lane === i));
  const left = r.seq.slice(popped);
  if (!free.length || !left.length) return null;
  const up = (n: number) => live.some((b) => b.n === n);
  const lane = pick(rng, free);
  if (!up(left[0])) return { lane, n: left[0] };
  const others = [...left.slice(1, 4), ...r.extras].filter((n) => !up(n));
  return others.length ? { lane, n: pick(rng, others) } : null;
}

/* ---------- Fractions ---------- */
export type Fraction = { n: number; d: number };
export const sameValue = (a: Fraction, b: Fraction) => a.n * b.d === b.n * a.d;
/** `right` is the pizza that matches the order. */
export type PizzaOrder = { order: Fraction; pizzas: Fraction[]; right: Fraction };
const PIZZA_DENS = [[2, 3, 4, 5, 6], [3, 4, 5, 6, 8]];
/** Orders in lowest terms and how many times finer the right pizza may be cut (at most 12 slices). */
const PIZZA_EQUAL: [Fraction, number[]][] = [
  [{ n: 1, d: 2 }, [2, 3, 4, 5, 6]], [{ n: 1, d: 3 }, [2, 3, 4]], [{ n: 2, d: 3 }, [2, 3, 4]],
  [{ n: 1, d: 4 }, [2, 3]], [{ n: 3, d: 4 }, [2, 3]],
  [{ n: 1, d: 5 }, [2]], [{ n: 2, d: 5 }, [2]], [{ n: 3, d: 5 }, [2]], [{ n: 4, d: 5 }, [2]],
  [{ n: 1, d: 6 }, [2]], [{ n: 5, d: 6 }, [2]],
];
export function pizzaOrder(level: number, rng: Rng): PizzaOrder {
  const differs = (list: Fraction[], f: Fraction) => !list.some((p) => sameValue(p, f));
  if (level < 2) {
    const dens = PIZZA_DENS[level];
    const d = pick(rng, dens);
    const order = { n: int(rng, 1, d - 1), d };
    const all = dens.flatMap((dd) => Array.from({ length: dd - 1 }, (_, i) => ({ n: i + 1, d: dd })));
    // Tempting wrong pizzas: one slice more or less, or the same number of slices of another size.
    const near = all.filter((f) => (f.d === d ? Math.abs(f.n - order.n) === 1 : f.n === order.n));
    const pizzas: Fraction[] = [order];
    for (const f of [...shuffle(rng, near).slice(0, level === 0 ? 1 : 2), ...shuffle(rng, all)])
      if (pizzas.length < 3 && differs(pizzas, f)) pizzas.push(f);
    return { order, right: order, pizzas: shuffle(rng, pizzas) };
  }
  // Equivalent fractions: the order is in lowest terms, the right pizza is cut into more slices.
  const [base, times] = pick(rng, PIZZA_EQUAL);
  const k = pick(rng, times);
  const right = { n: base.n * k, d: base.d * k };
  const pizzas: Fraction[] = [right];
  // The classic slip is to keep the numerator of the order; the others are one slice off.
  const tempting = [{ n: base.n, d: right.d }, ...shuffle(rng, [{ n: right.n + 1, d: right.d }, { n: right.n - 1, d: right.d }])];
  const rest = shuffle(rng, Array.from({ length: right.d - 1 }, (_, i) => ({ n: i + 1, d: right.d })));
  for (const f of [...tempting, ...rest])
    if (pizzas.length < 3 && f.n > 0 && f.n < f.d && differs(pizzas, f)) pizzas.push(f);
  return { order: base, right, pizzas: shuffle(rng, pizzas) };
}
/** Orders for one run: the customer never orders the same fraction twice. */
export const pizzaMaker = (level: number, rng: Rng) => noRepeat(() => pizzaOrder(level, rng), (o) => o.order.n + "/" + o.order.d);
export const pizzaSeconds = (level: number) => [14, 12, 14][Math.min(level, 2)];

/* ---------- Pattern train ---------- */
/**
 * `seq` is the whole train, `gap` the index of the empty car. Shape trains repeat `rule` (one period);
 * number trains add `step` from car to car.
 */
export type Pattern = { kind: "shapes" | "numbers"; seq: string[]; gap: number; answer: string; choices: string[]; rule: string[]; step: number };
const TOKENS = ["red-circle", "blue-square", "yellow-triangle", "green-star", "purple-heart"];
export const TRAIN_MOTIFS: Record<number, number[][]> = {
  0: [[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1, 1]],
  1: [[0, 1, 2], [0, 0, 1, 2], [0, 1, 1, 2], [0, 1, 2, 2], [0, 1, 0, 2], [0, 1, 2, 3]],
};
export function trainPattern(level: number, rng: Rng, motifIndex?: number): Pattern {
  if (level >= 2) {
    // Number patterns: add or subtract the same amount each car. The empty car is not always the last.
    const step = pick(rng, [2, 3, 4, 5, 10]);
    const up = rng() < 0.7;
    const start = up ? int(rng, 0, 20) : int(rng, 5 * step, 60);
    const nums = Array.from({ length: 5 }, (_, i) => start + (up ? 1 : -1) * step * i);
    const gap = int(rng, 2, 4);
    const answer = nums[gap];
    // Wrong choices sit on both sides of the answer at different distances, so "the middle one" is no shortcut.
    const wrong = shuffle(rng, [answer - 10, answer - 2, answer - 1, answer + 1, answer + 2, answer + 10])
      .filter((v) => v >= 0 && !nums.includes(v))
      .slice(0, 2);
    return {
      kind: "numbers",
      seq: nums.map(String),
      gap,
      answer: String(answer),
      choices: shuffle(rng, [answer, ...wrong]).map(String),
      rule: [],
      step: up ? step : -step,
    };
  }
  const motifs = TRAIN_MOTIFS[level];
  const motif = motifs[motifIndex === undefined ? int(rng, 0, motifs.length - 1) : motifIndex % motifs.length];
  const tokens = shuffle(rng, TOKENS);
  const period = motif.length;
  // Long enough to show the motif twice, short enough for big cars on a phone.
  const len = period === 4 ? 7 : period === 3 ? int(rng, 6, 7) : int(rng, 5, 6);
  const seq = Array.from({ length: len }, (_, i) => tokens[motif[i % period]]);
  // One whole period must stay visible beside the gap. On the easy level it comes before the gap.
  const gaps = seq.map((_, i) => i).filter((i) => (level === 0 ? i >= period : i >= period || len - 1 - i >= period));
  const gap = pick(rng, gaps);
  const answer = seq[gap];
  // Wrong choices are other cargo of this train, never a shape from outside it.
  const others = shuffle(rng, [...new Set(seq)].filter((t) => t !== answer));
  return { kind: "shapes", seq, gap, answer, choices: shuffle(rng, [answer, ...others.slice(0, 2)]), rule: motif.map((m) => tokens[m]), step: 0 };
}
/** Trains for one run: every motif of the level takes its turn and no train comes twice. */
export function trainMaker(level: number, rng: Rng): () => Pattern {
  let bag: number[] = [];
  return noRepeat(() => {
    if (level >= 2) return trainPattern(level, rng);
    if (!bag.length) bag = shuffle(rng, TRAIN_MOTIFS[level].map((_, i) => i));
    return trainPattern(level, rng, bag.pop());
  }, (p) => p.seq.join(",") + "@" + p.gap);
}
export const trainSeconds = (level: number) => [15, 15, 15][Math.min(level, 2)];

// Shared building blocks for the generated practice bank.
// Every exercise is produced deterministically from a family id and an index,
// so the same exercise always has the same wording, answer and worked solution.

export type Params = Record<string, number | string | undefined>;

/** One generated exercise before it is numbered. */
export type Draft = {
  /** Which wording template produced it (used to limit repeats of the same numbers). */
  ctx: number;
  /** The numbers that define the exercise mathematically. */
  core: (number | string)[];
  prompt: string;
  /** Full answer sentence shown after an attempt. */
  answer: string;
  /** Canonical answer used for checking a learner's response and by the independent checker. */
  value: string;
  why: string;
  /** Inputs for the independent checker. Keys starting with "_" are not shown in the prompt. */
  params: Params;
};

export type Family = {
  id: string;
  /** Short Hebrew skill name shown above the exercise. */
  skill: string;
  /** Existing lesson slugs where this practice appears. */
  lessons: string[];
  count: number;
  /** How many times the same numbers may appear with the same wording template. */
  cap?: number;
  make: (r: Rng) => Draft;
};

export type BankItem = {
  family: string;
  index: number;
  skill: string;
  prompt: string;
  answer: string;
  value: string;
  why: string;
  params: Params;
};

export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = seed >>> 0 || 1;
  }
  next() {
    // mulberry32
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(lo: number, hi: number) {
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
  /** Picks a wording template and returns its index too. */
  choose<T>(items: readonly T[]): [T, number] {
    const i = Math.floor(this.next() * items.length);
    return [items[i], i];
  }
}

export function seedOf(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** Plain number text: integers as is, decimals with at most two places and no trailing zeros. */
export function num(n: number) {
  if (Number.isInteger(n)) return String(n);
  return String(Math.round(n * 100) / 100);
}

/** Money with exactly two decimal places when there are agorot. */
export function money(n: number) {
  const cents = Math.round(n * 100);
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

export function frac(n: number, d: number) {
  const g = gcd(n, d);
  return d / g === 1 ? String(n / g) : n / g + "/" + d / g;
}

export function clock(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return h + ":" + String(m).padStart(2, "0");
}

// Names chosen so the sentences use "ל־X יש" or "של X" and never need gendered verbs.
export const NAMES = [
  "נועה", "איתי", "מאיה", "יונתן", "תמר", "עומר", "שירה", "אריאל", "הדר", "רוני",
  "ליאור", "עדי", "אורי", "יעל", "דניאל", "מיכל", "אמיר", "נטע", "גיא", "שקד",
  "אלון", "רותם", "עידו", "ליה", "אביב", "נוי", "סהר", "טל", "ענבר", "יובל",
] as const;

export function twoNames(r: Rng): [string, string] {
  const a = r.pick(NAMES);
  let b = r.pick(NAMES);
  while (b === a) b = r.pick(NAMES);
  return [a, b];
}

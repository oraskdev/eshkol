// Word chains (last letter → first letter) and order deduction from clues.
import { pick, shuffle, type Rng } from "./rng";

/* ───────────── Word chain ───────────── */

/** Everyday nouns that children in grades 1–3 read, without vowel marks. */
export const CHAIN_WORDS = [
  "אבא", "אוזן", "אור", "ארון", "אף", "בית", "בננה", "ברק", "גדר", "גזר", "גמל", "גן", "גשם", "דב", "דבש", "דג", "דלת",
  "הר", "ורד", "זאב", "זנב", "חבל", "חול", "חלב", "חלון", "חתול", "טל", "יד", "ילד", "ים", "ירח", "כדור", "כוכב",
  "כלב", "כסף", "לב", "לחם", "לימון", "מים", "מלך", "מגדל", "מטוס", "מפה", "נמר", "נר", "נחש", "נעל", "סוס",
  "ספר", "סל", "עט", "עז", "עץ", "ענן", "פרח", "פיל", "פרפר", "צב", "קוף", "קיר", "קול", "ראש", "רכב", "רגל",
  "שמש", "שולחן", "שעון", "שיר", "תות", "תיק", "תפוח", "תמר", "תרנגול",
] as const;

const FINALS: Record<string, string> = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };

/** The last letter as it is written at the start of a word (final forms become regular letters). */
export const lastLetter = (w: string) => { const l = w[w.length - 1]; return FINALS[l] ?? l; };
export const firstLetter = (w: string) => w[0];
export const canFollow = (a: string, b: string) => lastLetter(a) === firstLetter(b);

export const chainLength = (level: number) => [3, 5, 6][Math.min(level, 2)];

/** A random chain that uses each word once. */
export function chainRound(level: number, rng: Rng): { words: string[]; chain: string[] } {
  const n = chainLength(level);
  const words = [...CHAIN_WORDS] as string[];
  for (;;) {
    const chain = [pick(rng, words)];
    while (chain.length < n) {
      const next = shuffle(rng, words).find((w) => !chain.includes(w) && canFollow(chain[chain.length - 1], w));
      if (!next) break;
      chain.push(next);
    }
    if (chain.length === n) return { words: shuffle(rng, chain), chain };
  }
}

export const isChain = (list: string[]) => list.every((w, i) => i === 0 || canFollow(list[i - 1], w));

/* ───────────── Order deduction ───────────── */

export type Token = "star" | "circle" | "triangle" | "square" | "heart" | "moon";
export const TOKEN_HE: Record<Token, string> = { star: "כוכב", circle: "עיגול", triangle: "משולש", square: "ריבוע", heart: "לב", moon: "ירח" };
const ORDINAL = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי"];

export type Clue =
  | { kind: "before"; a: Token; b: Token }
  | { kind: "right-after"; a: Token; b: Token }
  | { kind: "next"; a: Token; b: Token }
  | { kind: "apart"; a: Token; b: Token }
  | { kind: "at"; a: Token; p: number }
  | { kind: "not-at"; a: Token; p: number };

/** Does the order (index 0 = first) satisfy the clue? */
export function clueHolds(c: Clue, order: Token[]): boolean {
  const pa = order.indexOf(c.a);
  if (pa < 0) return false;
  if (c.kind === "at") return pa === c.p;
  if (c.kind === "not-at") return pa !== c.p;
  const pb = order.indexOf(c.b);
  if (pb < 0) return false;
  if (c.kind === "before") return pa < pb;
  if (c.kind === "right-after") return pa === pb + 1;
  if (c.kind === "next") return Math.abs(pa - pb) === 1;
  return Math.abs(pa - pb) > 1;
}

export function clueText(c: Clue, size: number): string {
  const n = (t: Token) => "ה" + TOKEN_HE[t];
  const place = (p: number) => (p === size - 1 ? "האחרון" : "ה" + ORDINAL[p]);
  switch (c.kind) {
    case "before": return n(c.a) + " נמצא לפני " + n(c.b);
    case "right-after": return n(c.a) + " נמצא מיד אחרי " + n(c.b);
    case "next": return n(c.a) + " ו" + n(c.b) + " צמודים זה לזה";
    case "apart": return n(c.a) + " ו" + n(c.b) + " לא צמודים";
    case "at": return n(c.a) + " במקום " + place(c.p);
    case "not-at": return n(c.a) + " לא במקום " + place(c.p);
  }
}

export function permutations<T>(list: T[]): T[][] {
  if (list.length <= 1) return [list.slice()];
  return list.flatMap((x, i) => permutations([...list.slice(0, i), ...list.slice(i + 1)]).map((p) => [x, ...p]));
}

function trueClues(order: Token[]): Clue[] {
  const out: Clue[] = [];
  for (const a of order)
    for (const b of order) {
      if (a === b) continue;
      const c: Clue[] = [{ kind: "before", a, b }, { kind: "right-after", a, b }];
      if (a < b) c.push({ kind: "next", a, b }, { kind: "apart", a, b });
      for (const x of c) if (clueHolds(x, order)) out.push(x);
    }
  return out;
}

export const codeSize = (level: number) => [3, 4, 5][Math.min(level, 2)];

/** A hidden order with the fewest clues we found that leave exactly one possible answer. */
export function codeRound(level: number, rng: Rng): { tokens: Token[]; secret: Token[]; clues: Clue[] } {
  const size = codeSize(level);
  const tokens = shuffle(rng, Object.keys(TOKEN_HE) as Token[]).slice(0, size);
  const secret = shuffle(rng, tokens);
  const all = permutations(tokens);
  const place: Clue[] = secret.flatMap((a, p) => [
    { kind: "at", a, p } as Clue,
    ...Array.from({ length: size }, (_, q) => q).filter((q) => q !== p).map((q) => ({ kind: "not-at", a, p: q }) as Clue),
  ]);
  // Relations first; places only when relations are not enough.
  const pool = [...shuffle(rng, trueClues(secret)), ...shuffle(rng, place)];
  const clues: Clue[] = [];
  let left = all;
  for (const c of pool) {
    const narrowed = left.filter((o) => clueHolds(c, o));
    if (narrowed.length < left.length) { clues.push(c); left = narrowed; }
    if (left.length === 1) break;
  }
  // Drop clues that are not needed.
  for (let i = clues.length - 1; i >= 0; i--) {
    const without = clues.filter((_, j) => j !== i);
    if (all.filter((o) => without.every((c) => clueHolds(c, o))).length === 1) clues.splice(i, 1);
  }
  return { tokens, secret, clues: shuffle(rng, clues) };
}

export const solutionsFor = (tokens: Token[], clues: Clue[]) => permutations(tokens).filter((o) => clues.every((c) => clueHolds(c, o)));

/** Points for a cracked code. The first two wrong orders are free; every further one takes 10 points, down to 10. */
export const codePrize = (size: number, wrongTries: number) => Math.max(10, 30 + size * 10 - Math.max(0, wrongTries - 2) * 10);
/** What to tell the player about an order that breaks rules: how many, and one of them in words. */
export function brokenRules(clues: Clue[], order: Token[], size: number): string {
  const failing = clues.filter((c) => !clueHolds(c, order));
  if (!failing.length) return "";
  return (failing.length === 1 ? "כלל אחד לא מתקיים: " : failing.length + " כללים לא מתקיימים. למשל: ") + clueText(failing[0], size) + ".";
}
/** Seconds without a move after which the easy word chain marks the word that fits. */
export const CHAIN_HINT_SECONDS = 6;
/** After a wrong word, taps on words are ignored this long: a double tap is one mistake, not two. */
export const CHAIN_MISS_HOLD_MS = 600;
export const chainTapHeld = (now: number, lastMiss: number) => now - lastMiss < CHAIN_MISS_HOLD_MS;

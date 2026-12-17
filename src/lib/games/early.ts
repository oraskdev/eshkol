// Kindergarten games: sorting toys by colour and size, and "what comes next" picture sequences.
import { int, pick, shuffle, type Rng } from "./rng";

/* ---------- Colour and size sorting ---------- */
export type ToyColor = "red" | "blue" | "yellow" | "green";
export type ToyKind = "ball" | "star" | "heart" | "balloon";
export type Toy = { kind: ToyKind; color: ToyColor; big: boolean };

export const TOY_COLORS: Record<ToyColor, { name: string; hex: string; dark: string }> = {
  red: { name: "אדום", hex: "#e53935", dark: "#9a1b1b" },
  blue: { name: "כחול", hex: "#2e86de", dark: "#174f8a" },
  yellow: { name: "צהוב", hex: "#ffc531", dark: "#b08400" },
  green: { name: "ירוק", hex: "#2fbf5f", dark: "#1a7a3a" },
};
/** Every toy name is masculine, so one adjective form fits all of them. */
export const TOY_NAMES: Record<ToyKind, string> = { ball: "כדור", star: "כוכב", heart: "לב", balloon: "בלון" };

export type SortBin = { label: string; color?: ToyColor; big?: boolean };

/** Level 0: two colours. Level 1: big or small. Level 2: colour and size together, four baskets. */
export function sortBins(level: number): SortBin[] {
  if (level === 0) return [{ label: "אדום", color: "red" }, { label: "כחול", color: "blue" }];
  if (level === 1) return [{ label: "גדול", big: true }, { label: "קטן", big: false }];
  return [
    { label: "אדום גדול", color: "red", big: true },
    { label: "אדום קטן", color: "red", big: false },
    { label: "כחול גדול", color: "blue", big: true },
    { label: "כחול קטן", color: "blue", big: false },
  ];
}

export const fitsBin = (bin: SortBin, toy: Toy) =>
  (bin.color === undefined || bin.color === toy.color) && (bin.big === undefined || bin.big === toy.big);

/** Index of the one basket that takes this toy. */
export const binForToy = (level: number, toy: Toy) => sortBins(level).findIndex((b) => fitsBin(b, toy));

export function nextToy(level: number, rng: Rng, previous?: Toy): Toy {
  const kinds: ToyKind[] = ["ball", "star", "heart", "balloon"];
  for (;;) {
    const color: ToyColor = level === 1 ? pick(rng, ["red", "blue", "yellow", "green"] as const) : pick(rng, ["red", "blue"] as const);
    // At the colour level the size still changes so children learn to ignore it.
    const toy: Toy = { kind: pick(rng, kinds), color, big: rng() < 0.5 };
    if (!previous || toy.kind !== previous.kind || toy.color !== previous.color || toy.big !== previous.big) return toy;
  }
}
export const toyName = (t: Toy) => TOY_NAMES[t.kind] + " " + TOY_COLORS[t.color].name + " " + (t.big ? "גדול" : "קטן");
/** Seconds a toy takes to slide down the chute; it speeds up as the game goes on. */
export const chuteSeconds = (level: number, done: number) => Math.max(2.8, [7, 6.5, 8][Math.min(level, 2)] - done * 0.25);

/* ---------- What comes next ---------- */
export type SeqIcon = "dot" | "arrow" | "flower";
/** One picture card: how many icons, how big (0–3), turned how far clockwise (degrees). */
export type SeqCard = { count: number; size: number; turn: number };
export type SeqRule = "count-up" | "grow" | "shrink" | "turn" | "count-down" | "grow-count" | "count-two" | "turn-half" | "count-turn";
export type Sequence = { rule: SeqRule; icon: SeqIcon; color: number; cards: SeqCard[]; answer: SeqCard; choices: SeqCard[] };

export const RULE_HINTS: Record<SeqRule, string> = {
  "count-up": "בכל כרטיס יש אחד יותר",
  grow: "בכל כרטיס הציור גדל",
  shrink: "בכל כרטיס הציור קטן",
  turn: "החץ מסתובב רבע סיבוב בכל פעם",
  "count-down": "בכל כרטיס יש אחד פחות",
  "grow-count": "בכל כרטיס יש אחד יותר והם גדלים",
  "count-two": "בכל כרטיס יש שניים יותר",
  "turn-half": "החץ מסתובב חצי רבע סיבוב בכל פעם",
  "count-turn": "בכל כרטיס יש אחד יותר והחצים מסתובבים רבע סיבוב",
};
export const RULES_BY_LEVEL: SeqRule[][] = [
  ["count-up", "grow", "shrink"],
  ["turn", "count-down", "grow-count"],
  ["count-two", "turn-half", "count-turn"],
];

export const sameCard = (a: SeqCard, b: SeqCard) => a.count === b.count && a.size === b.size && ((a.turn - b.turn) % 360 + 360) % 360 === 0;
const norm = (c: SeqCard): SeqCard => ({ ...c, turn: ((c.turn % 360) + 360) % 360 });

/** Three shown cards follow the rule; the fourth is the answer. Turned decoys appear only for arrows, which look different when turned. */
export function sequenceRound(level: number, rng: Rng, previous?: SeqRule): Sequence {
  const rules = RULES_BY_LEVEL[Math.min(level, 2)];
  let rule = pick(rng, rules);
  if (rule === previous) rule = rules[(rules.indexOf(rule) + 1) % rules.length];
  const color = int(rng, 0, 4);
  let all: SeqCard[] = [];
  let icon: SeqIcon = "dot";
  if (rule === "count-up") { const s = int(rng, 1, 2); all = [0, 1, 2, 3].map((i) => ({ count: s + i, size: 1, turn: 0 })); }
  if (rule === "grow") { icon = "flower"; all = [0, 1, 2, 3].map((i) => ({ count: 1, size: i, turn: 0 })); }
  if (rule === "shrink") { icon = "flower"; all = [3, 2, 1, 0].map((s) => ({ count: 1, size: s, turn: 0 })); }
  if (rule === "count-down") { const s = int(rng, 5, 6); all = [0, 1, 2, 3].map((i) => ({ count: s - i, size: 1, turn: 0 })); }
  if (rule === "grow-count") { icon = "flower"; all = [0, 1, 2, 3].map((i) => ({ count: i + 1, size: i, turn: 0 })); }
  if (rule === "count-two") { const s = int(rng, 1, 2); all = [0, 1, 2, 3].map((i) => ({ count: s + 2 * i, size: 0, turn: 0 })); }
  if (rule === "turn" || rule === "turn-half") {
    icon = "arrow";
    const step = rule === "turn" ? 90 : 45;
    const s = int(rng, 0, 3) * 90;
    all = [0, 1, 2, 3].map((i) => norm({ count: 1, size: 2, turn: s + step * i }));
  }
  if (rule === "count-turn") { icon = "arrow"; const s = int(rng, 0, 3) * 90; all = [0, 1, 2, 3].map((i) => norm({ count: i + 1, size: 0, turn: s + 90 * i })); }
  const answer = all[3];
  // Wrong cards: the rule applied once too few or too many times, or the last card repeated.
  const wrong: SeqCard[] = [];
  const add = (c: SeqCard) => { const n = norm(c); if (n.count > 0 && n.size >= 0 && n.size <= 3 && !sameCard(n, answer) && !wrong.some((w) => sameCard(w, n))) wrong.push(n); };
  const last = all[2];
  add(last);
  add({ ...answer, count: answer.count + 1 });
  add({ ...answer, count: answer.count - 1 });
  if (icon === "arrow") { add({ ...answer, turn: answer.turn + 90 }); add({ ...answer, turn: answer.turn + 180 }); }
  add({ ...answer, size: answer.size === 3 ? 1 : answer.size + 1 });
  add({ ...answer, size: answer.size === 0 ? 2 : answer.size - 1 });
  const decoys = shuffle(rng, wrong.filter((w) => !sameCard(w, last))).slice(0, 1);
  return { rule, icon, color, cards: all.slice(0, 3), answer, choices: shuffle(rng, [answer, last, ...decoys]) };
}
export const sequenceSeconds = (level: number) => [14, 13, 12][Math.min(level, 2)];

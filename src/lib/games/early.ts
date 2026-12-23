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
/**
 * The toys of one level run: every toy of the level once, in a random order (16 toys with two colours,
 * 32 with four), so no toy comes twice in the 12 rounds, even with the two mistakes a run allows.
 */
export function toyRun(level: number, rng: Rng): Toy[] {
  const kinds: ToyKind[] = ["ball", "star", "heart", "balloon"];
  const colors: ToyColor[] = level === 1 ? ["red", "blue", "yellow", "green"] : ["red", "blue"];
  return shuffle(rng, kinds.flatMap((kind) => colors.flatMap((color) => [true, false].map((big) => ({ kind, color, big })))));
}
export const toyName = (t: Toy) => TOY_NAMES[t.kind] + " " + TOY_COLORS[t.color].name + " " + (t.big ? "גדול" : "קטן");
/** The same toy with the definite article on every word, as Hebrew needs: "הכדור הכחול הגדול". */
export const theToy = (t: Toy) => "ה" + TOY_NAMES[t.kind] + " ה" + TOY_COLORS[t.color].name + " ה" + (t.big ? "גדול" : "קטן");
/** Seconds a toy takes to slide down the chute; it speeds up as the game goes on. */
export const chuteSeconds = (level: number, done: number) => Math.max(2.8, [7, 6.5, 8][Math.min(level, 2)] - done * 0.25);

/* ---------- What comes next ---------- */
export type SeqIcon = "dot" | "arrow" | "flower" | "star" | "heart";
/** One picture card: how many icons, how big (0–3), turned how far clockwise (degrees). */
export type SeqCard = { count: number; size: number; turn: number };
export type SeqRule = "count-up" | "grow" | "shrink" | "turn" | "count-down" | "grow-count" | "count-two" | "turn-half" | "count-turn" | "count-two-down";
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
  "count-two-down": "בכל כרטיס יש שניים פחות",
};
export const RULES_BY_LEVEL: SeqRule[][] = [
  ["count-up", "grow", "shrink", "count-down"],
  ["turn", "count-down", "grow-count"],
  ["count-two", "turn-half", "count-turn", "count-two-down"],
];
/** Pictures that look the same when turned, so they are used for counting and size rules. */
export const PLAIN_ICONS: SeqIcon[] = ["dot", "flower", "star", "heart"];
export const SEQ_CHOICES = 4;

export const sameCard = (a: SeqCard, b: SeqCard) => a.count === b.count && a.size === b.size && ((a.turn - b.turn) % 360 + 360) % 360 === 0;
const norm = (c: SeqCard): SeqCard => ({ ...c, turn: ((c.turn % 360) + 360) % 360 });
/** Two puzzles are the same when the rule, the picture and the three shown cards are the same (colour aside). */
export const sequenceKey = (q: Sequence) => q.icon + "|" + sequenceShape(q);
/** The same, but blind to the picture: growing hearts and growing stars are one puzzle. */
export const sequenceShape = (q: Sequence) => q.rule + "|" + q.cards.map((c) => c.count + "." + c.size + "." + c.turn).join("|");

/**
 * Three shown cards follow the rule; the fourth is the answer. The picture, the first card and the direction
 * of a turn are drawn at random for every rule, so one level holds dozens of different puzzles.
 * Four choices: the answer and three wrong cards that differ in the thing the rule changes.
 * Turned cards appear only for arrows, which look different when turned.
 */
export function sequenceRound(level: number, rng: Rng, previous?: SeqRule): Sequence {
  const rules = RULES_BY_LEVEL[Math.min(level, 2)];
  let rule = pick(rng, rules);
  if (rule === previous) rule = rules[(rules.indexOf(rule) + 1) % rules.length];
  const color = int(rng, 0, 4);
  const four = [0, 1, 2, 3];
  let all: SeqCard[] = [];
  let icon: SeqIcon = pick(rng, PLAIN_ICONS);
  if (rule === "count-up") { const s = int(rng, 1, 4); all = four.map((i) => ({ count: s + i, size: 1, turn: 0 })); }
  if (rule === "grow") { const n = int(rng, 1, 3); all = four.map((i) => ({ count: n, size: i, turn: 0 })); }
  if (rule === "shrink") { const n = int(rng, 1, 3); all = four.map((i) => ({ count: n, size: 3 - i, turn: 0 })); }
  // Counting back starts from a small number at the easy level and from a bigger one after it.
  if (rule === "count-down") { const s = level === 0 ? int(rng, 4, 6) : int(rng, 5, 9); all = four.map((i) => ({ count: s - i, size: 1, turn: 0 })); }
  if (rule === "grow-count") { const s = int(rng, 1, 3); all = four.map((i) => ({ count: s + i, size: i, turn: 0 })); }
  if (rule === "count-two") { const s = int(rng, 1, 3); all = four.map((i) => ({ count: s + 2 * i, size: 0, turn: 0 })); }
  if (rule === "count-two-down") { const s = int(rng, 7, 9); all = four.map((i) => ({ count: s - 2 * i, size: 0, turn: 0 })); }
  if (rule === "turn" || rule === "turn-half") {
    icon = "arrow";
    const step = (rule === "turn" ? 90 : 45) * (rng() < 0.5 ? 1 : -1);
    const s = rule === "turn" ? int(rng, 0, 3) * 90 : int(rng, 0, 7) * 45;
    all = four.map((i) => norm({ count: 1, size: 2, turn: s + step * i }));
  }
  if (rule === "count-turn") {
    icon = "arrow";
    const s = int(rng, 0, 3) * 90, step = rng() < 0.5 ? 90 : -90;
    all = four.map((i) => norm({ count: i + 1, size: 0, turn: s + step * i }));
  }
  const answer = all[3];
  const wrong: SeqCard[] = [];
  const add = (c: SeqCard) => { const n = norm(c); if (n.count > 0 && n.count <= 9 && n.size >= 0 && n.size <= 3 && !sameCard(n, answer) && !wrong.some((w) => sameCard(w, n))) wrong.push(n); };
  // Near misses change what the rule changes: one or two more or fewer, a size up or down, another turn.
  const counts = rule.startsWith("count") || rule === "grow-count";
  const sizes = rule === "grow" || rule === "shrink" || rule === "grow-count";
  if (counts) for (const d of [-1, 1, -2, 2]) add({ ...answer, count: answer.count + d });
  if (sizes) for (const d of [-1, 1, -2, 2, -3, 3]) add({ ...answer, size: answer.size + d });
  if (icon === "arrow") for (const d of rule === "turn-half" ? [45, -45, 90, 180] : [90, 180, 270]) add({ ...answer, turn: answer.turn + d });
  const near = shuffle(rng, wrong.slice());
  // Other wrong cards mix two changes, so the last shown card is not always among the choices.
  const far: SeqCard[] = [];
  const addFar = (c: SeqCard) => { const n = norm(c); if (n.count > 0 && n.count <= 9 && n.size >= 0 && n.size <= 3 && !sameCard(n, answer) && ![...wrong, ...far].some((w) => sameCard(w, n))) far.push(n); };
  addFar(all[2]);
  addFar({ ...answer, count: answer.count + 1 });
  addFar({ ...answer, count: answer.count - 1 });
  addFar({ ...answer, size: answer.size === 3 ? 2 : answer.size + 1 });
  addFar({ ...answer, size: answer.size === 0 ? 1 : answer.size - 1 });
  addFar({ ...all[2], count: all[2].count + 1 });
  const decoys = [...near.slice(0, 2), ...shuffle(rng, [...near.slice(2), ...far])].slice(0, SEQ_CHOICES - 1);
  return { rule, icon, color, cards: all.slice(0, 3), answer, choices: shuffle(rng, [answer, ...decoys]) };
}
function dealRun(level: number, rng: Rng, count: number): Sequence[] {
  const out: Sequence[] = [];
  const seen = new Set<string>();
  for (let guard = 0; out.length < count && guard < 1200; guard++) {
    const q = sequenceRound(level, rng, out[out.length - 1]?.rule);
    // After many tries the fresh shapes are used up: then a new picture is enough, and at the very end anything goes.
    if (seen.has(sequenceShape(q)) && guard < 600) continue;
    if (seen.has(sequenceKey(q)) && guard < 1000) continue;
    seen.add(sequenceShape(q));
    seen.add(sequenceKey(q));
    out.push(q);
  }
  return out;
}
/**
 * The puzzles of one run: never the same rule twice in a row, and no puzzle twice. The first ten (a game
 * without mistakes) also differ from each other in their numbers, sizes or turns, not only in the picture.
 */
export function sequenceRun(level: number, rng: Rng, count: number): Sequence[] {
  let run = dealRun(level, rng, count);
  // A run can paint itself into a corner (only the rule just used has fresh puzzles left): deal again.
  for (let tries = 0; tries < 40 && new Set(run.slice(0, 10).map(sequenceShape)).size < Math.min(10, run.length); tries++) run = dealRun(level, rng, count);
  return run;
}
export const sequenceSeconds = (level: number) => [14, 13, 12][Math.min(level, 2)];

import { sample, shuffle, type Rng } from "./rng";

/** Garden pictures and their Hebrew names (drawn in code by the game component). */
export const GARDEN = [
  { key: "flower", word: "פרח" },
  { key: "sun", word: "שמש" },
  { key: "tree", word: "עץ" },
  { key: "apple", word: "תפוח" },
  { key: "ball", word: "כדור" },
  { key: "cloud", word: "ענן" },
  { key: "fish", word: "דג" },
  { key: "house", word: "בית" },
  { key: "star", word: "כוכב" },
  { key: "leaf", word: "עלה" },
] as const;

export type MemoryCard = { id: number; pair: string; face: "picture" | "word" };

/** Pairs per level and the grid columns that fit them. */
export const memoryLayout = (level: number) => [
  { pairs: 4, cols: 2 },
  { pairs: 6, cols: 3 },
  { pairs: 8, cols: 4 },
][Math.min(level, 2)];
/** Milliseconds every card is shown before the cards turn face down. */
export const peekMs = (level: number) => [1000, 1200, 1200][Math.min(level, 2)];
/** Said while the cards are shown: the level clock (owned by the shell) is already counting. */
export const PEEK_NOTE = "זכרו את הקלפים, השעון כבר רץ";
/** The note stays longer than the look itself, so there is time to read it. */
export const peekNoteMs = (level: number) => Math.max(peekMs(level), 3200);
/**
 * Stars for a cleared board. Three stars need a good memory: at most pairs − 3 wrong flips
 * (1 of 4 pairs, 3 of 6, 5 of 8). Two stars allow about twice as many.
 */
export const memoryStars = (mistakes: number, pairs: number): 1 | 2 | 3 => (mistakes <= pairs - 3 ? 3 : mistakes <= 2 * pairs - 5 ? 2 : 1);

/**
 * Easy and medium: two identical pictures. Hard: a picture and its written Hebrew word,
 * so the player reads to make each match.
 */
export function memoryDeck(level: number, rng: Rng): MemoryCard[] {
  const { pairs } = memoryLayout(level);
  const items = sample(rng, GARDEN, pairs);
  const cards: MemoryCard[] = items.flatMap((it, i) => [
    { id: i * 2, pair: it.key, face: "picture" as const },
    { id: i * 2 + 1, pair: it.key, face: level >= 2 ? ("word" as const) : ("picture" as const) },
  ]);
  return shuffle(rng, cards);
}

export const isPair = (a: MemoryCard, b: MemoryCard) => a.id !== b.id && a.pair === b.pair;

export const wordFor = (key: string) => GARDEN.find((g) => g.key === key)?.word ?? "";

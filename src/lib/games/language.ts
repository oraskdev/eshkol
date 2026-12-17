// Language games: English words for pictures, and Hebrew number and gender sorting.
import { pick, sample, shuffle, type Rng } from "./rng";

/* ---------- English picture words ---------- */
/** English word, Hebrew meaning, level it first appears, and real look-alike words for the hard level. */
export const ENGLISH_WORDS: { en: string; he: string; level: number; alike: [string, string, string] }[] = [
  { en: "cat", he: "חתול", level: 0, alike: ["car", "cap", "cut"] },
  { en: "dog", he: "כלב", level: 0, alike: ["dot", "dig", "fog"] },
  { en: "fish", he: "דג", level: 0, alike: ["dish", "wish", "fist"] },
  { en: "bird", he: "ציפור", level: 0, alike: ["bed", "bad", "bud"] },
  { en: "sun", he: "שמש", level: 0, alike: ["sum", "fun", "bun"] },
  { en: "moon", he: "ירח", level: 0, alike: ["mood", "noon", "soon"] },
  { en: "star", he: "כוכב", level: 0, alike: ["stop", "stair", "scar"] },
  { en: "tree", he: "עץ", level: 0, alike: ["three", "free", "true"] },
  { en: "flower", he: "פרח", level: 0, alike: ["floor", "follow", "flow"] },
  { en: "apple", he: "תפוח", level: 0, alike: ["able", "angle", "apply"] },
  { en: "ball", he: "כדור", level: 1, alike: ["bell", "bill", "doll"] },
  { en: "house", he: "בית", level: 1, alike: ["horse", "mouse", "hose"] },
  { en: "car", he: "מכונית", level: 1, alike: ["cat", "jar", "card"] },
  { en: "book", he: "ספר", level: 1, alike: ["look", "boot", "cook"] },
  { en: "bus", he: "אוטובוס", level: 1, alike: ["bug", "box", "bun"] },
  { en: "cup", he: "כוס", level: 1, alike: ["cap", "cut", "pup"] },
  { en: "cake", he: "עוגה", level: 1, alike: ["lake", "bake", "cape"] },
  { en: "banana", he: "בננה", level: 1, alike: ["band", "bean", "barn"] },
  { en: "key", he: "מפתח", level: 1, alike: ["kid", "keep", "knee"] },
  { en: "bed", he: "מיטה", level: 1, alike: ["red", "bad", "bee"] },
  { en: "chair", he: "כיסא", level: 1, alike: ["chain", "cheer", "hair"] },
  { en: "hat", he: "כובע", level: 1, alike: ["hot", "hut", "cat"] },
  { en: "egg", he: "ביצה", level: 1, alike: ["leg", "beg", "peg"] },
  { en: "shoe", he: "נעל", level: 1, alike: ["show", "shop", "shoot"] },
];
export const wordsFor = (level: number) => ENGLISH_WORDS.filter((w) => w.level <= Math.min(level, 1));
export type WordRound = { en: string; he: string; options: string[] };

/** Three bubbles at the first level, four after that. The hard level uses words that look alike. */
export function englishRound(level: number, rng: Rng, previous?: string): WordRound {
  const pool = wordsFor(level);
  let w = pick(rng, pool);
  if (w.en === previous) w = pool[(pool.indexOf(w) + 1) % pool.length];
  const count = level === 0 ? 2 : 3;
  const wrong = level >= 2 ? sample(rng, w.alike, count) : sample(rng, pool.filter((p) => p.en !== w.en).map((p) => p.en), count);
  return { en: w.en, he: w.he, options: shuffle(rng, [w.en, ...wrong]) };
}

/* ---------- Hebrew: singular and plural, masculine and feminine ---------- */
export type GrammarSet = { gates: [string, string]; title: string; items: { word: string; gate: 0 | 1; tip?: string }[] };

export const GRAMMAR_SETS: GrammarSet[] = [
  {
    title: "יחיד או רבים?",
    gates: ["יחיד", "רבים"],
    items: [
      ...["ילד", "ילדה", "ספר", "מחברת", "כלב", "עוגה", "שולחן", "כיסא", "פרח", "ציפור", "עץ", "חלון", "תפוח", "מכונית", "כדור", "נעל"].map((word) => ({ word, gate: 0 as const })),
      ...["ילדים", "ילדות", "ספרים", "מחברות", "כלבים", "עוגות", "שולחנות", "כיסאות", "פרחים", "ציפורים", "עצים", "חלונות", "תפוחים", "מכוניות", "כדורים", "נעליים"].map((word) => ({ word, gate: 1 as const })),
    ],
  },
  {
    title: "זכר או נקבה?",
    gates: ["זכר", "נקבה"],
    items: [
      ...["ספר", "כלב", "שולחן", "ילד", "עץ", "כדור", "סוס", "דג", "חלון", "תפוח", "עיפרון", "גשם"].map((word) => ({ word, gate: 0 as const, tip: "אומרים " + word + " אחד" })),
      ...["ילדה", "מחברת", "עוגה", "מכונית", "שמלה", "פרה", "חנות", "דלת", "גינה", "מיטה", "בובה", "חולצה"].map((word) => ({ word, gate: 1 as const, tip: "אומרים " + word + " אחת" })),
    ],
  },
  {
    title: "זכר או נקבה? מילים מבלבלות",
    gates: ["זכר", "נקבה"],
    items: [
      { word: "לילה", gate: 0, tip: "אומרים לילה טוב, לכן לילה זכר" },
      { word: "שדה", gate: 0, tip: "אומרים שדה ירוק, לכן שדה זכר" },
      { word: "קפה", gate: 0, tip: "אומרים קפה חם, לכן קפה זכר" },
      { word: "מחנה", gate: 0, tip: "אומרים מחנה גדול, לכן מחנה זכר" },
      { word: "זית", gate: 0, tip: "אומרים זית ירוק, לכן זית זכר" },
      { word: "בית", gate: 0, tip: "אומרים בית גדול, לכן בית זכר" },
      { word: "פה", gate: 0, tip: "אומרים פה פתוח, לכן פה זכר" },
      { word: "שירות", gate: 0, tip: "אומרים שירות טוב, לכן שירות זכר" },
      { word: "עיר", gate: 1, tip: "אומרים עיר גדולה, לכן עיר נקבה" },
      { word: "ארץ", gate: 1, tip: "אומרים ארץ יפה, לכן ארץ נקבה" },
      { word: "אבן", gate: 1, tip: "אומרים אבן כבדה, לכן אבן נקבה" },
      { word: "רגל", gate: 1, tip: "אומרים רגל ארוכה, לכן רגל נקבה" },
      { word: "עין", gate: 1, tip: "אומרים עין פקוחה, לכן עין נקבה" },
      { word: "אוזן", gate: 1, tip: "אומרים אוזן קטנה, לכן אוזן נקבה" },
      { word: "כוס", gate: 1, tip: "אומרים כוס מלאה, לכן כוס נקבה" },
      { word: "ציפור", gate: 1, tip: "אומרים ציפור קטנה, לכן ציפור נקבה" },
    ],
  },
];
export const grammarSet = (level: number) => GRAMMAR_SETS[Math.min(level, GRAMMAR_SETS.length - 1)];
export const grammarRounds = 12;
/** Twelve words with both gates well represented: six from each side. */
export function grammarWords(level: number, rng: Rng) {
  const set = grammarSet(level);
  const a = sample(rng, set.items.filter((i) => i.gate === 0), grammarRounds / 2);
  const b = sample(rng, set.items.filter((i) => i.gate === 1), grammarRounds / 2);
  return shuffle(rng, [...a, ...b]);
}
export const gateOf = (level: number, word: string) => grammarSet(level).items.find((i) => i.word === word)?.gate;
/** Seconds a word takes to slide down to the fork. */
export const slideSeconds = (level: number, done: number) => Math.max(3, [7, 7, 8][Math.min(level, 2)] - done * 0.25);

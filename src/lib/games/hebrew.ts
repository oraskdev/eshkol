// Hebrew letters and words for the letter rain and word building games.
import { int, pick, sample, shuffle, type Rng } from "./rng";

/** Each letter with its name and a familiar word that starts with it. */
export const LETTERS: { letter: string; name: string; word: string }[] = [
  { letter: "א", name: "אלף", word: "אריה" },
  { letter: "ב", name: "בית", word: "בננה" },
  { letter: "ג", name: "גימל", word: "גמל" },
  { letter: "ד", name: "דלת", word: "דג" },
  { letter: "ה", name: "הא", word: "הר" },
  { letter: "ו", name: "וו", word: "ורד" },
  { letter: "ז", name: "זין", word: "זברה" },
  { letter: "ח", name: "חית", word: "חתול" },
  { letter: "ט", name: "טית", word: "טלפון" },
  { letter: "י", name: "יוד", word: "ירח" },
  { letter: "כ", name: "כף", word: "כדור" },
  { letter: "ל", name: "למד", word: "לימון" },
  { letter: "מ", name: "מם", word: "מטרייה" },
  { letter: "נ", name: "נון", word: "נמר" },
  { letter: "ס", name: "סמך", word: "סוס" },
  { letter: "ע", name: "עין", word: "עץ" },
  { letter: "פ", name: "פא", word: "פיל" },
  { letter: "צ", name: "צדי", word: "צב" },
  { letter: "ק", name: "קוף", word: "קוף" },
  { letter: "ר", name: "ריש", word: "רכבת" },
  { letter: "ש", name: "שין", word: "שמש" },
  { letter: "ת", name: "תיו", word: "תפוח" },
];

/** Final letters with a word that ends with each. */
export const FINALS: { letter: string; plain: string; name: string; word: string }[] = [
  { letter: "ך", plain: "כ", name: "כף סופית", word: "מלך" },
  { letter: "ם", plain: "מ", name: "מם סופית", word: "ים" },
  { letter: "ן", plain: "נ", name: "נון סופית", word: "גן" },
  { letter: "ף", plain: "פ", name: "פא סופית", word: "כף" },
  { letter: "ץ", plain: "צ", name: "צדי סופית", word: "עץ" },
];

/** Letters that young readers often mix up. */
export const LOOK_ALIKE: [string, string][] = [
  ["ב", "כ"], ["ד", "ר"], ["ה", "ח"], ["ו", "ז"], ["ג", "נ"], ["ט", "מ"], ["ע", "צ"], ["ס", "ם"],
];

export type LetterRound = { target: string; name: string; hint: string; pool: string[] };

/** Easy: letters with different shapes. Medium: a look-alike joins the rain. Hard: final versus regular letters. */
export function letterRound(level: number, rng: Rng, previous: string | readonly string[] = []): LetterRound {
  // Letters that were already asked in this run do not come back until every other letter had its turn.
  const used = typeof previous === "string" ? [previous] : previous;
  const fresh = <T,>(all: T[], ok: (x: T) => boolean) => { const left = all.filter(ok); return left.length ? left : all; };
  if (level >= 2) {
    const f = pick(rng, fresh(FINALS, (x) => !used.includes(x.letter) && !used.includes(x.plain)));
    const useFinal = rng() < 0.5;
    const target = useFinal ? f.letter : f.plain;
    const name = useFinal ? f.name : LETTERS.find((l) => l.letter === f.plain)!.name;
    const hint = useFinal ? "בסוף המילה " + f.word : "בתחילת המילה " + LETTERS.find((l) => l.letter === f.plain)!.word;
    const others = FINALS.flatMap((x) => [x.letter, x.plain]).filter((x) => x !== target);
    return { target, name, hint, pool: [f.letter === target ? f.plain : f.letter, ...sample(rng, others.filter((x) => x !== f.letter && x !== f.plain), 3)] };
  }
  if (level === 1) {
    const pair = pick(rng, fresh(LOOK_ALIKE, ([a, b]) => !used.includes(a) && !used.includes(b)));
    const [target, twin] = rng() < 0.5 ? pair : [pair[1], pair[0]];
    const info = LETTERS.find((l) => l.letter === target) ?? { name: "מם סופית", word: "ים" };
    const hint = target === "ם" ? "בסוף המילה ים" : "כמו " + info.word;
    const others = LETTERS.map((l) => l.letter).filter((x) => x !== target && x !== twin);
    return { target, name: info.name, hint, pool: [twin, twin, ...sample(rng, others, 2)] };
  }
  const info = pick(rng, fresh(LETTERS, (l) => !used.includes(l.letter)));
  const blocked = new Set(LOOK_ALIKE.filter((p) => p.includes(info.letter)).flat());
  const others = LETTERS.map((l) => l.letter).filter((x) => x !== info.letter && !blocked.has(x));
  return { target: info.letter, name: info.name, hint: "כמו " + info.word, pool: sample(rng, others, 4) };
}

/** Each falling letter is the target about one time in three. */
export const rainLetter = (r: LetterRound, rng: Rng) => (rng() < 0.36 ? r.target : r.pool[int(rng, 0, r.pool.length - 1)]);

/** Words with a clue. Spelling follows the full (vowel-less) spelling used in Israeli first grade books. Easy clues are two or three words long. */
export const WORDS: { word: string; clue: string; level: number }[] = [
  { word: "דג", clue: "שוחה במים", level: 0 },
  { word: "גן", clue: "ילדים משחקים בו", level: 0 },
  { word: "ים", clue: "מים וגלים", level: 0 },
  { word: "עץ", clue: "יש לו ענפים", level: 0 },
  { word: "סוס", clue: "דוהר מהר", level: 0 },
  { word: "בית", clue: "גרים בו", level: 0 },
  { word: "אור", clue: "ההפך מחושך", level: 0 },
  { word: "שמש", clue: "מאירה ביום", level: 0 },
  { word: "ירח", clue: "מאיר בלילה", level: 0 },
  { word: "פרח", clue: "צומח בגינה", level: 0 },
  { word: "חלב", clue: "משקה לבן", level: 0 },
  { word: "ספר", clue: "קוראים בו", level: 0 },
  { word: "כלב", clue: "נובח הב הב", level: 0 },
  { word: "ענן", clue: "מוריד גשם", level: 0 },
  { word: "גזר", clue: "ירק כתום", level: 0 },
  { word: "חתול", clue: "אומר מיאו ואוהב ללקק חלב", level: 1 },
  { word: "תפוח", clue: "פרי עגול, אדום או ירוק", level: 1 },
  { word: "כדור", clue: "בועטים בו במגרש", level: 1 },
  { word: "ארנב", clue: "יש לו אוזניים ארוכות והוא קופץ", level: 1 },
  { word: "כוכב", clue: "נוצץ בשמיים בלילה", level: 1 },
  { word: "מטוס", clue: "טס בשמיים ומוביל נוסעים", level: 1 },
  { word: "חלון", clue: "מסתכלים דרכו החוצה", level: 1 },
  { word: "שעון", clue: "מראה לנו מה השעה", level: 1 },
  { word: "פרפר", clue: "חרק עם כנפיים צבעוניות", level: 1 },
  { word: "ילדה", clue: "בת קטנה", level: 1 },
  { word: "שולחן", clue: "יושבים לידו לאכול", level: 2 },
  { word: "ציפור", clue: "יש לה כנפיים והיא מצייצת", level: 2 },
  { word: "מכונית", clue: "נוסעת על ארבעה גלגלים", level: 2 },
  { word: "מטרייה", clue: "פותחים אותה כשיורד גשם", level: 2 },
  { word: "עיפרון", clue: "כותבים ומציירים בו", level: 2 },
  { word: "אופניים", clue: "רוכבים עליהם ומדוושים ברגליים", level: 2 },
  { word: "גלידה", clue: "קינוח קר ומתוק", level: 2 },
  { word: "תרנגול", clue: "קורא קוקוריקו בבוקר", level: 2 },
  { word: "מחברת", clue: "כותבים בה בבית הספר", level: 2 },
];

export type WordRound = { word: string; clue: string; tiles: string[] };

/** The word's own letters in the order they were dealt (extra letters left out). */
export const dealtOrder = (r: { word: string; tiles: string[] }) => r.tiles.filter((t) => r.word.includes(t)).join("");

/**
 * Letter tiles are the word's letters, shuffled, plus extra letters that are not in the word: one for a
 * two-letter word at the easy level, two from the medium level on. The word's letters are never dealt in
 * the right order, and never simply backwards when another order exists.
 */
export function wordRound(level: number, rng: Rng, used: readonly string[] = []): WordRound {
  const pool = WORDS.filter((w) => w.level === Math.min(level, 2) && !used.includes(w.word));
  const w = pick(rng, pool.length ? pool : WORDS.filter((x) => x.level === Math.min(level, 2)));
  const letters = [...w.word];
  // An extra letter is never the regular form of a final letter in the word (נ next to ן would be a trap).
  const taken = new Set([...letters, ...FINALS.filter((f) => letters.includes(f.letter)).map((f) => f.plain)]);
  const decoys = sample(rng, LETTERS.map((l) => l.letter).filter((l) => !taken.has(l)), level === 0 ? (letters.length === 2 ? 1 : 0) : 2);
  const back = letters.slice().reverse().join("");
  let tiles = shuffle(rng, [...letters, ...decoys]);
  for (let i = 0; i < 60; i++) {
    const order = dealtOrder({ word: w.word, tiles });
    if (order !== w.word && (order !== back || letters.length < 3)) break;
    tiles = shuffle(rng, tiles);
  }
  // Two letters can only be in order or backwards: backwards it is.
  if (dealtOrder({ word: w.word, tiles }) === w.word) tiles = tiles.reverse();
  return { word: w.word, clue: w.clue, tiles };
}

/** The next letter must match the word at the current position. */
export const nextLetterOk = (word: string, placed: number, letter: string) => [...word][placed] === letter;

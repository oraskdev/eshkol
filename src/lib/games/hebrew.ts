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
export function letterRound(level: number, rng: Rng, previous?: string): LetterRound {
  if (level >= 2) {
    const f = pick(rng, FINALS.filter((x) => x.letter !== previous));
    const useFinal = rng() < 0.5;
    const target = useFinal ? f.letter : f.plain;
    const name = useFinal ? f.name : LETTERS.find((l) => l.letter === f.plain)!.name;
    const hint = useFinal ? "בסוף המילה " + f.word : "בתחילת המילה " + LETTERS.find((l) => l.letter === f.plain)!.word;
    const others = FINALS.flatMap((x) => [x.letter, x.plain]).filter((x) => x !== target);
    return { target, name, hint, pool: [f.letter === target ? f.plain : f.letter, ...sample(rng, others.filter((x) => x !== f.letter && x !== f.plain), 3)] };
  }
  if (level === 1) {
    const pair = pick(rng, LOOK_ALIKE.filter(([a, b]) => a !== previous && b !== previous));
    const [target, twin] = rng() < 0.5 ? pair : [pair[1], pair[0]];
    const info = LETTERS.find((l) => l.letter === target) ?? { name: "מם סופית", word: "ים" };
    const hint = target === "ם" ? "בסוף המילה ים" : "כמו " + info.word;
    const others = LETTERS.map((l) => l.letter).filter((x) => x !== target && x !== twin);
    return { target, name: info.name, hint, pool: [twin, twin, ...sample(rng, others, 2)] };
  }
  const info = pick(rng, LETTERS.filter((l) => l.letter !== previous));
  const blocked = new Set(LOOK_ALIKE.filter((p) => p.includes(info.letter)).flat());
  const others = LETTERS.map((l) => l.letter).filter((x) => x !== info.letter && !blocked.has(x));
  return { target: info.letter, name: info.name, hint: "כמו " + info.word, pool: sample(rng, others, 4) };
}

/** Each falling letter is the target about one time in three. */
export const rainLetter = (r: LetterRound, rng: Rng) => (rng() < 0.36 ? r.target : r.pool[int(rng, 0, r.pool.length - 1)]);

/** Words with a clue. Spelling follows the full (vowel-less) spelling used in Israeli first grade books. */
export const WORDS: { word: string; clue: string; level: number }[] = [
  { word: "דג", clue: "שוחה במים ויש לו סנפירים", level: 0 },
  { word: "גן", clue: "כאן ילדים קטנים משחקים ולומדים", level: 0 },
  { word: "ים", clue: "הרבה מים מלוחים וגלים", level: 0 },
  { word: "עץ", clue: "צמח גבוה עם גזע וענפים", level: 0 },
  { word: "סוס", clue: "דוהר מהר ויש לו רעמה", level: 0 },
  { word: "בית", clue: "המקום שבו גרים", level: 0 },
  { word: "אור", clue: "ההפך מחושך", level: 0 },
  { word: "שמש", clue: "מאירה בשמיים ביום", level: 0 },
  { word: "ירח", clue: "מאיר בשמיים בלילה", level: 0 },
  { word: "פרח", clue: "צומח בגינה, צבעוני וריחני", level: 0 },
  { word: "חלב", clue: "משקה לבן שמקבלים מפרה", level: 0 },
  { word: "ספר", clue: "קוראים בו סיפור", level: 0 },
  { word: "כלב", clue: "חבר נאמן שנובח", level: 0 },
  { word: "ענן", clue: "ממנו יורד גשם", level: 0 },
  { word: "גזר", clue: "ירק כתום שארנבים אוהבים", level: 0 },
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

/** Letter tiles are the word's letters, shuffled; from the medium level two extra letters join as decoys. */
export function wordRound(level: number, rng: Rng, used: readonly string[] = []): WordRound {
  const pool = WORDS.filter((w) => w.level === Math.min(level, 2) && !used.includes(w.word));
  const w = pick(rng, pool.length ? pool : WORDS.filter((x) => x.level === Math.min(level, 2)));
  const letters = [...w.word];
  const decoys = level === 0 ? [] : sample(rng, LETTERS.map((l) => l.letter).filter((l) => !letters.includes(l)), 2);
  let tiles = shuffle(rng, [...letters, ...decoys]);
  // Never show the answer already in order.
  if (tiles.join("") === w.word) tiles = tiles.reverse();
  return { word: w.word, clue: w.clue, tiles };
}

/** The next letter must match the word at the current position. */
export const nextLetterOk = (word: string, placed: number, letter: string) => [...word][placed] === letter;

// Sorting sets for the science belt. Every item belongs to exactly one bin.
import { sample, shuffle, type Rng } from "./rng";

/** Name, bin index, and for surprising items the reason. */
export type SortItem = [name: string, bin: number, why?: string];
export type SortSet = { bins: [string, string, string]; items: SortItem[]; fact: string };

export const SORT_SETS: SortSet[] = [
  {
    bins: ["בעל חיים", "צמח", "דומם"],
    fact: "בעלי חיים וצמחים חיים: הם גדלים וניזונים. דומם אינו חי.",
    items: [
      ["כלב", 0], ["ציפור", 0], ["דג", 0], ["נמלה", 0], ["חתול", 0], ["פרפר", 0], ["צב", 0], ["צפרדע", 0], ["סוס", 0], ["דבורה", 0],
      ["עץ", 1], ["פרח", 1], ["דשא", 1], ["קקטוס", 1], ["שיח", 1], ["חמנייה", 1], ["דקל", 1], ["כלנית", 1], ["שרך", 1], ["ורד", 1],
      ["אבן", 2], ["כיסא", 2], ["מכונית", 2], ["כדור", 2], ["ספר", 2], ["ענן", 2], ["עיפרון", 2], ["שעון", 2], ["כפית", 2], ["נעל", 2],
    ],
  },
  {
    bins: ["יונק", "עוף", "דג"],
    fact: "יונק מניק גורים בחלב. לעוף יש נוצות ומקור. דג נושם בזימים.",
    items: [
      ["כלב", 0], ["חתול", 0], ["פרה", 0], ["סוס", 0], ["פיל", 0], ["אריה", 0], ["קוף", 0], ["ארנב", 0], ["עכבר", 0], ["גמל", 0],
      ["יונה", 1], ["נשר", 1], ["תרנגולת", 1], ["ברווז", 1], ["ינשוף", 1], ["דרור", 1], ["חסידה", 1], ["תוכי", 1], ["שחף", 1], ["עורב", 1],
      ["כריש", 2, "כריש נושם בזימים ויש לו סנפירים: הוא דג."], ["סלמון", 2], ["קרפיון", 2], ["דג זהב", 2], ["טונה", 2], ["סרדין", 2], ["אמנון", 2], ["דג ליצן", 2], ["בורי", 2], ["דג חרב", 2],
    ],
  },
  {
    bins: ["יונק", "עוף", "דג"],
    fact: "בודקים: מניק בחלב? יונק. יש נוצות? עוף. נושם בזימים? דג.",
    items: [
      ["עטלף", 0, "עטלף עף, אבל הוא מניק את גוריו בחלב: יונק."],
      ["לווייתן", 0, "לווייתן חי בים, אבל נושם אוויר ומניק: יונק."],
      ["דולפין", 0, "דולפין חי בים, אבל נושם אוויר ומניק: יונק."],
      ["כלב ים", 0, "כלב ים שוחה היטב, אבל מניק את גוריו: יונק."],
      ["ברווזן", 0, "ברווזן מטיל ביצים, אבל מניק את גוריו: יונק."],
      ["קיפוד", 0, "לקיפוד יש קוצים, והוא מניק את גוריו: יונק."],
      ["קנגורו", 0, "קנגורו מניק את הגור שבכיס: יונק."],
      ["סנאי", 0, "סנאי מניק את גוריו בחלב: יונק."],
      ["פינגווין", 1, "פינגווין לא עף, אבל יש לו נוצות ומקור: עוף."],
      ["יען", 1, "יען לא עף, אבל יש לו נוצות ומקור: עוף."],
      ["טווס", 1, "לטווס יש נוצות ומקור: עוף."],
      ["פלמינגו", 1, "לפלמינגו יש נוצות ומקור: עוף."],
      ["ינשוף", 1, "לינשוף יש נוצות ומקור: עוף."],
      ["שקנאי", 1, "לשקנאי יש נוצות ומקור גדול: עוף."],
      ["תרנגולת", 1, "תרנגולת כמעט לא עפה, אבל יש לה נוצות: עוף."],
      ["ברבור", 1, "ברבור שוחה על המים, ויש לו נוצות: עוף."],
      ["כריש", 2, "כריש נושם בזימים ויש לו סנפירים: דג."],
      ["סוסון ים", 2, "סוסון ים נושם בזימים: דג."],
      ["צלופח", 2, "צלופח נראה כמו נחש, אבל נושם בזימים: דג."],
      ["דג מעופף", 2, "דג מעופף דואה מעל המים, אבל נושם בזימים: דג."],
      ["דג חרב", 2, "דג חרב נושם בזימים: דג."],
      ["טונה", 2, "טונה נושמת בזימים: דג."],
      ["דג ליצן", 2, "דג ליצן נושם בזימים: דג."],
      ["קרפיון", 2, "קרפיון נושם בזימים: דג."],
    ],
  },
];

export const sortSet = (level: number) => SORT_SETS[Math.min(level, SORT_SETS.length - 1)];
export const sortRounds = 12;
/** The belt order for one game: twelve different items, the same number from every bin, shuffled. */
export function beltItems(level: number, rng: Rng): SortItem[] {
  const set = sortSet(level);
  const each = sortRounds / set.bins.length;
  return shuffle(rng, set.bins.flatMap((_, bin) => sample(rng, set.items.filter((i) => i[1] === bin), each)));
}
export const binOf = (level: number, item: string) => sortSet(level).items.find(([w]) => w === item)?.[1];
/** Why an item belongs where it does: shown after a mistake. */
export const sortWhy = (set: SortSet, item: SortItem) => item[2] ?? "הסל הנכון של " + item[0] + ": " + set.bins[item[1]] + ".";
/**
 * The queue after an item was handled. A correctly sorted item leaves. A missed one returns three
 * items later, so it has to be sorted right before the level can be finished.
 */
export function afterSort<T>(queue: readonly T[], correct: boolean): T[] {
  const [first, ...rest] = queue;
  if (correct || first === undefined) return rest;
  const at = Math.min(rest.length, 3);
  return [...rest.slice(0, at), first, ...rest.slice(at)];
}
/** Seconds an item takes to travel the belt. */
export const beltSeconds = (level: number, done: number) => Math.max(3.4, [7, 6.5, 6.5][Math.min(level, 2)] - done * 0.25);

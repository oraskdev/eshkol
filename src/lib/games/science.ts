// Sorting sets for the science belt. Every item belongs to exactly one bin.
import { shuffle, type Rng } from "./rng";

export type SortSet = { bins: [string, string]; items: [string, 0 | 1][]; fact: string };

export const SORT_SETS: SortSet[] = [
  {
    bins: ["חי", "דומם"],
    fact: "יצור חי גדל, ניזון ומתרבה. דומם לא עושה את אלה.",
    items: [
      ["כלב", 0], ["עץ", 0], ["פרח", 0], ["ציפור", 0], ["דג", 0], ["נמלה", 0], ["תינוק", 0], ["פטרייה", 0],
      ["אבן", 1], ["כיסא", 1], ["מכונית", 1], ["כדור", 1], ["ספר", 1], ["ענן", 1], ["עיפרון", 1], ["שעון", 1],
    ],
  },
  {
    bins: ["צמח", "בעל חיים"],
    fact: "צמחים מייצרים מזון בעזרת אור השמש. בעלי חיים ניזונים ממזון שהם מוצאים.",
    items: [
      ["חיטה", 0], ["קקטוס", 0], ["ורד", 0], ["אלון", 0], ["דשא", 0], ["חמנייה", 0], ["זית", 0], ["תמר", 0],
      ["דבורה", 1], ["נחש", 1], ["לווייתן", 1], ["צפרדע", 1], ["עכביש", 1], ["תולעת", 1], ["ינשוף", 1], ["אלמוג", 1],
    ],
  },
  {
    bins: ["יונק", "לא יונק"],
    fact: "יונקים מניקים את הוולדות בחלב. גם עטלף, לווייתן ודולפין הם יונקים.",
    items: [
      ["עטלף", 0], ["לווייתן", 0], ["דולפין", 0], ["פיל", 0], ["קיפוד", 0], ["עכבר", 0], ["סוס", 0], ["גמל", 0],
      ["פינגווין", 1], ["כריש", 1], ["צפרדע", 1], ["תנין", 1], ["יען", 1], ["צב", 1], ["תרנגולת", 1], ["דבורה", 1],
    ],
  },
];

export const sortSet = (level: number) => SORT_SETS[Math.min(level, SORT_SETS.length - 1)];
export const sortRounds = 12;
/** The belt order for one game: a shuffled mix with both bins well represented. */
export const beltItems = (level: number, rng: Rng) => shuffle(rng, sortSet(level).items).slice(0, sortRounds);
export const binOf = (level: number, item: string) => sortSet(level).items.find(([w]) => w === item)?.[1];
/** Seconds an item takes to travel the belt. */
export const beltSeconds = (level: number, done: number) => Math.max(3.2, [7, 6, 6][Math.min(level, 2)] - done * 0.25);

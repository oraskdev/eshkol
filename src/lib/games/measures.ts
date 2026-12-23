// Primary school measurement games: clocks, Israeli money, place value, estimating measures and sharing with remainders.
import { int, pick, sample, shuffle, type Rng } from "./rng";

/** Wraps a number or an expression so it reads left to right inside Hebrew text. */
const ltr = (s: string | number) => "\u2066" + s + "\u2069";

/**
 * Draws until the key is new for this run and differs from the previous one. A repeat is allowed
 * only when the pool has run out, so the generator never hangs.
 */
function fresh<T>(make: () => T | null, key: (t: T) => string, previous?: string, used?: ReadonlySet<string>): T {
  let last: T | null = null;
  for (let i = 0; i < 900; i++) {
    const t = make();
    if (!t) continue;
    last = t;
    const k = key(t);
    if (k === previous && i < 800) continue;
    if (used?.has(k) && i < 600) continue;
    return t;
  }
  if (!last) throw new Error("no question could be generated");
  return last;
}

/* ---------- Clock ---------- */
export type ClockTime = { h: number; m: number };
/** Hour names in the feminine form used for clock times. */
export const HOUR_WORDS = ["", "אחת", "שתיים", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע", "עשר", "אחת עשרה", "שתים עשרה"];
const nextHour = (h: number) => (h % 12) + 1;
const prevHour = (h: number) => ((h + 10) % 12) + 1;

export const clockDigital = (t: ClockTime) => t.h + ":" + String(t.m).padStart(2, "0");
/** How the time is said in Hebrew: "שלוש", "שלוש וחצי", "שלוש ורבע", "רבע לארבע". */
export function clockWords(t: ClockTime) {
  const w = HOUR_WORDS[t.h];
  if (t.m === 0) return w;
  if (t.m === 30) return w + " וחצי";
  if (t.m === 15) return w + " ורבע";
  return "רבע ל" + HOUR_WORDS[nextHour(t.h)];
}
/** Hand angles in degrees clockwise from 12. The hour hand moves on as the minutes pass. */
export const handAngles = (t: ClockTime) => ({ hour: (t.h % 12) * 30 + t.m * 0.5, minute: t.m * 6 });
export const sameTime = (a: ClockTime, b: ClockTime) => a.h === b.h && a.m === b.m;
export const clockMinutes = (level: number) => [[0], [0, 30], [0, 15, 30, 45]][Math.min(level, 2)];
/** Every time a level can ask: 12, 24 or 48 of them. */
export const clockTimes = (level: number): ClockTime[] => Array.from({ length: 12 }, (_, i) => clockMinutes(level).map((m) => ({ h: i + 1, m }))).flat();
/** All the times of a level in a random order: one run takes them from the top, so none repeats. */
export const clockDeck = (level: number, rng: Rng) => shuffle(rng, clockTimes(level));
/** Where the two hands point, in words: "המחוג הקצר על 7 והארוך על 12". */
export function clockHands(t: ClockTime) {
  const short = t.m === 0 ? "על " + t.h : t.m === 15 ? "קצת אחרי " + t.h : t.m === 30 ? "בין " + t.h + " ל־" + nextHour(t.h) : "קרוב ל־" + nextHour(t.h);
  return "המחוג הקצר " + short + " והארוך על " + (t.m === 0 ? 12 : t.m / 5);
}

/**
 * Tickets for one clock. Typical mix-ups: the hour hand read one number off, the right hour with the
 * wrong minutes, and the two hands swapped (6:00 read as 12:30).
 */
export function clockChoices(level: number, rng: Rng, time: ClockTime): ClockTime[] {
  const { h, m } = time;
  const pool: ClockTime[] = [];
  for (const hh of [h, nextHour(h), prevHour(h)]) for (const mm of clockMinutes(level)) if (hh !== h || mm !== m) pool.push({ h: hh, m: mm });
  const wrong = shuffle(rng, pool);
  // The swapped reading is offered only where its minutes belong to the level, so it is never an obvious odd one out.
  if (m === 0 && h !== 12 && clockMinutes(level).includes(h * 5)) wrong.unshift({ h: 12, m: h * 5 });
  return shuffle(rng, [time, ...wrong.slice(0, level >= 2 ? 3 : 2)]);
}
export function clockQuestion(level: number, rng: Rng, previous?: ClockTime): { time: ClockTime; choices: ClockTime[] } {
  let time: ClockTime;
  do time = { h: int(rng, 1, 12), m: pick(rng, clockMinutes(level)) };
  while (previous && sameTime(time, previous));
  return { time, choices: clockChoices(level, rng, time) };
}
/** Hands for the "set the clock" rounds: both start away from the answer, so both have to be moved. */
export function clockStart(time: ClockTime, rng: Rng): ClockTime {
  const h = ((time.h - 1 + int(rng, 2, 10)) % 12) + 1;
  const m = pick(rng, [0, 15, 30, 45].filter((x) => x !== time.m));
  return { h, m };
}
/** Seconds for one clock: reading a ticket is quicker than setting two hands. */
export const clockSeconds = (level: number, set: boolean) => (set ? [22, 22, 24] : [12, 12, 14])[Math.min(level, 2)];

/* ---------- Confirm buttons ---------- */
/** After a wrong confirm the button sleeps: at least this long, and until the answer is changed. */
export const WRONG_HOLD_MS = 1000;
export type ConfirmBar = { answer: string; until: number };
export const barConfirm = (answer: string, now: number): ConfirmBar => ({ answer, until: now + WRONG_HOLD_MS });
/** True while the confirm button must not work: the same wrong answer is still set, or the wrong confirm was under a second ago. */
export const confirmBarred = (bar: ConfirmBar | null, answer: string, now: number) => !!bar && (bar.answer === answer || now < bar.until);

/* ---------- Israeli money ---------- */
/** Values in agorot. Coins: 10 agorot, ½, 1, 2, 5 and 10 shekels. Notes: 20, 50, 100 and 200 shekels. */
export type Money = { value: number; note: boolean; label: string };
export const MONEY: Money[] = [
  { value: 10, note: false, label: "10 אג׳" },
  { value: 50, note: false, label: "½ ₪" },
  { value: 100, note: false, label: "1 ₪" },
  { value: 200, note: false, label: "2 ₪" },
  { value: 500, note: false, label: "5 ₪" },
  { value: 1000, note: false, label: "10 ₪" },
  { value: 2000, note: true, label: "20 ₪" },
  { value: 5000, note: true, label: "50 ₪" },
  { value: 10000, note: true, label: "100 ₪" },
  { value: 20000, note: true, label: "200 ₪" },
];
/** The words under a coin in the till. Agorot coins say so, so 10 agorot is never mistaken for 10 shekels. */
export const moneyCaption = (m: Money) => (m.value < 100 ? m.value + " אג׳" : m.label);
export function moneyFor(level: number): Money[] {
  const values = [[100, 200, 500, 1000], [100, 200, 500, 1000, 2000, 5000], [10, 50, 100, 200, 500, 1000, 2000]][Math.min(level, 2)];
  return MONEY.filter((m) => values.includes(m.value));
}
/** A price in agorot: whole shekels up to 19, then up to 99, then with agorot (multiples of 10). Not twice in one run. */
export function shopPrice(level: number, rng: Rng, previous?: number, used?: ReadonlySet<string>): number {
  return fresh<number>(
    () => (level === 0 ? int(rng, 3, 19) * 100 : level === 1 ? int(rng, 21, 99) * 100 : int(rng, 2, 40) * 100 + int(rng, 1, 9) * 10),
    String, previous === undefined ? undefined : String(previous), used,
  );
}
/** "12.50 ₪" or "7 ₪". */
export const shekels = (agorot: number) => (agorot % 100 === 0 ? String(agorot / 100) : (agorot / 100).toFixed(2)) + " ₪";
/** The fewest coins and notes that make the amount exactly. */
export function fewestPieces(amount: number, values: number[]): number {
  const best = new Array<number>(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const v of values) if (v <= a && best[a - v] + 1 < best[a]) best[a] = best[a - v] + 1;
  return best[amount];
}
export const shopSeconds = (level: number) => [25, 25, 30][Math.min(level, 2)];
/** Places on the payment tray: two more than the fewest pieces, so paying everything in the smallest coin does not fit. */
export const trayPlaces = (price: number, values: number[]) => fewestPieces(price, values) + 2;
/** Columns of the tray per level; with two rows it holds the largest tray of that level. */
export const TRAY_COLUMNS = [3, 4, 6];
/** What a tray says after a piece is added: paid exactly, too much, full but still short, or still open. */
export function trayState(tray: number[], price: number, places: number): "paid" | "over" | "full" | "open" {
  const sum = tray.reduce((s, v) => s + v, 0);
  return sum === price ? "paid" : sum > price ? "over" : tray.length >= places ? "full" : "open";
}

/* ---------- Place value ---------- */
/** The target is never shown as plain digits: it is said in words or written as a mixed-up sum. */
export type PlaceTask = { target: number; places: number; prompt: string; form: "words" | "sum" };
export const PLACE_NAMES = ["יחידות", "עשרות", "מאות", "אלפים"];
export const placeDigits = (n: number, places: number) => Array.from({ length: places }, (_, i) => Math.floor(n / 10 ** i) % 10);
export const placeValue = (counts: number[]) => counts.reduce((s, c, i) => s + c * 10 ** i, 0);

const UNIT_WORDS = ["", "אחת", "שתיים", "שלוש", "ארבע", "חמש", "שש", "שבע", "שמונה", "תשע"];
const TEN_WORDS = ["", "עשר", "עשרים", "שלושים", "ארבעים", "חמישים", "שישים", "שבעים", "שמונים", "תשעים"];
const HUNDRED_WORDS = ["", "מאה", "מאתיים", "שלוש מאות", "ארבע מאות", "חמש מאות", "שש מאות", "שבע מאות", "שמונה מאות", "תשע מאות"];
const THOUSAND_WORDS = ["", "אלף", "אלפיים", "שלושת אלפים", "ארבעת אלפים", "חמשת אלפים", "ששת אלפים", "שבעת אלפים", "שמונת אלפים", "תשעת אלפים"];
/** A whole number from 1 to 9,999 in Hebrew words, as it is said when counting: "שלוש מאות עשרים ושבע". */
export function numberWords(n: number): string {
  const parts: string[] = [];
  if (n >= 1000) parts.push(THOUSAND_WORDS[Math.floor(n / 1000)]);
  if (n % 1000 >= 100) parts.push(HUNDRED_WORDS[Math.floor(n / 100) % 10]);
  const rest = n % 100;
  if (rest >= 11 && rest <= 19) parts.push(UNIT_WORDS[rest - 10].replace("שתיים", "שתים") + " עשרה");
  else {
    if (rest >= 10) parts.push(TEN_WORDS[Math.floor(rest / 10)]);
    if (rest % 10) parts.push(UNIT_WORDS[rest % 10]);
  }
  if (parts.length > 1) parts[parts.length - 1] = "ו" + parts[parts.length - 1];
  return parts.join(" ");
}
/** The place parts of a number, largest first: 405 → [400, 5]. */
export const placeParts = (n: number, places: number) => placeDigits(n, places).map((d, i) => d * 10 ** i).filter((v) => v > 0).reverse();

/**
 * Two-digit numbers, then three digits with zeros, then four digits. The first two levels say the number in
 * words or give it as a sum that is not in place order (7 + 30); the last one is always a mixed-up sum.
 */
export function placeTask(level: number, rng: Rng, previous?: number, used?: ReadonlySet<string>): PlaceTask {
  return fresh<PlaceTask>(() => {
    let target: number;
    const places = level + 2;
    if (level === 0) target = int(rng, 11, 99);
    else if (level === 1) {
      target = int(rng, 101, 999);
      if (rng() < 0.35) target -= (Math.floor(target / 10) % 10) * 10; // a zero in the tens, like 405
    } else target = int(rng, 1001, 9999);
    if (target % 10 === 0 && level === 0) return null;
    const parts = placeParts(target, places);
    // A round number such as 200 or 3,000 has one part only: nothing to place.
    if (parts.length < 2) return null;
    if (level < 2 && rng() < 0.5) return { target, places, prompt: numberWords(target), form: "words" };
    // Never largest-first: that order would only need copying the digits.
    let order = shuffle(rng, parts);
    if (order.every((v, i) => v === parts[i])) order = parts.slice().reverse();
    return { target, places, prompt: order.map((v) => v.toLocaleString("en-US")).join(" + "), form: "sum" };
  }, (t) => String(t.target), previous === undefined ? undefined : String(previous), used);
}
export const placeSeconds = (level: number) => [35, 45, 60][Math.min(level, 2)];

/* ---------- Estimating measures ---------- */
/** `why` is the full sentence or the conversion that explains the answer. */
export type EstimateQuestion =
  | { kind: "pick"; prompt: string; choices: string[]; answer: string; why: string }
  | { kind: "compare"; prompt: string; left: string; right: string; answer: "left" | "right" | "equal"; leftBase: number; rightBase: number; why: string };

/** A sentence with a gap, the number, and the one sensible unit out of cm, m and km. */
export const LENGTHS: [string, number, "ס״מ" | "מ׳" | "ק״מ"][] = [
  ["אורך עיפרון חדש הוא בערך", 18, "ס״מ"],
  ["אורך מחק הוא בערך", 5, "ס״מ"],
  ["אורך מזלג הוא בערך", 20, "ס״מ"],
  ["גובה של ילד בכיתה ג׳ הוא בערך", 130, "ס״מ"],
  ["אורך ספר לימוד הוא בערך", 28, "ס״מ"],
  ["רוחב של אצבע הוא בערך", 1, "ס״מ"],
  ["אורך כף יד של ילד הוא בערך", 15, "ס״מ"],
  ["גובה של כוס שתייה הוא בערך", 10, "ס״מ"],
  ["אורך מברשת שיניים הוא בערך", 18, "ס״מ"],
  ["גובה שולחן כתיבה הוא בערך", 75, "ס״מ"],
  ["אורך נעל של ילד הוא בערך", 22, "ס״מ"],
  ["עובי של ספר עבה הוא בערך", 4, "ס״מ"],
  ["גובה דלת הוא בערך", 2, "מ׳"],
  ["אורך מיטה הוא בערך", 2, "מ׳"],
  ["אורך אוטובוס עירוני הוא בערך", 12, "מ׳"],
  ["אורך בריכה אולימפית הוא", 50, "מ׳"],
  ["אורך מגרש כדורגל הוא בערך", 100, "מ׳"],
  ["גובה תקרה בחדר הוא בערך", 3, "מ׳"],
  ["אורך מכונית פרטית הוא בערך", 4, "מ׳"],
  ["גובה בניין של ארבע קומות הוא בערך", 12, "מ׳"],
  ["גובה ג׳ירפה בוגרת הוא בערך", 5, "מ׳"],
  ["רוחב כיתה הוא בערך", 7, "מ׳"],
  ["אורך לווייתן כחול הוא בערך", 25, "מ׳"],
  ["גובה עמוד תאורה ברחוב הוא בערך", 8, "מ׳"],
  ["המרחק מתל אביב לירושלים בכביש הוא בערך", 60, "ק״מ"],
  ["המרחק מבאר שבע לאילת בכביש הוא בערך", 240, "ק״מ"],
  ["מרחק שהולכים ברגל בשעה אחת הוא בערך", 5, "ק״מ"],
  ["אורך חוף הים התיכון של ישראל הוא בערך", 190, "ק״מ"],
  ["המרחק מתל אביב לחיפה בכביש הוא בערך", 90, "ק״מ"],
  ["אורך ריצת מרתון הוא בערך", 42, "ק״מ"],
  ["אורך נהר הירדן הוא בערך", 250, "ק״מ"],
  ["המרחק מתל אביב לאילת בכביש הוא בערך", 350, "ק״מ"],
  ["מרחק שרוכבים על אופניים בשעה אחת הוא בערך", 15, "ק״מ"],
];
/** The object and three weights; the first is the sensible one. */
export const WEIGHTS: [string, string, string, string][] = [
  ["תפוח", "200 גרם", "2 ק״ג", "20 ק״ג"],
  ["ביצה", "60 גרם", "6 ק״ג", "600 גרם"],
  ["חתול בית", "4 ק״ג", "40 ק״ג", "40 גרם"],
  ["ילד בכיתה ג׳", "30 ק״ג", "3 ק״ג", "300 ק״ג"],
  ["מכונית פרטית", "1,500 ק״ג", "150 ק״ג", "15 ק״ג"],
  ["פיל אפריקני בוגר", "5,000 ק״ג", "500 ק״ג", "50 ק״ג"],
  ["עיפרון", "5 גרם", "5 ק״ג", "500 גרם"],
  ["בקבוק מלא בליטר מים", "1 ק״ג", "10 ק״ג", "10 גרם"],
  ["שקית סוכר רגילה מהסופר", "1 ק״ג", "10 ק״ג", "10 גרם"],
  ["מטבע של שקל", "3.5 גרם", "3.5 ק״ג", "350 גרם"],
  ["תינוק שזה עתה נולד", "3 ק״ג", "30 ק״ג", "300 גרם"],
  ["אבטיח", "6 ק״ג", "60 ק״ג", "60 גרם"],
  ["ילקוט מלא ספרים", "5 ק״ג", "50 ק״ג", "50 גרם"],
  ["כדורגל", "430 גרם", "43 ק״ג", "4 גרם"],
  ["כיכר לחם", "750 גרם", "75 ק״ג", "7 גרם"],
  ["כלב גדול", "30 ק״ג", "300 גרם", "300 ק״ג"],
  ["אופניים של ילד", "10 ק״ג", "100 גרם", "100 ק״ג"],
  ["טלפון נייד", "200 גרם", "20 ק״ג", "2 גרם"],
  ["בננה", "120 גרם", "12 ק״ג", "1 גרם"],
  ["סוס", "500 ק״ג", "50 ק״ג", "5 ק״ג"],
  ["ספר לימוד", "400 גרם", "40 ק״ג", "4 גרם"],
  ["מקרר", "70 ק״ג", "7 ק״ג", "700 גרם"],
  ["עלה של עץ", "1 גרם", "1 ק״ג", "100 גרם"],
];
/** Unit pairs: the big unit, the small unit and how many small units are in one big one. */
export const UNIT_PAIRS: { big: string; small: string; factor: number; kind: "length" | "weight" }[] = [
  { big: "מ׳", small: "ס״מ", factor: 100, kind: "length" },
  { big: "ק״מ", small: "מ׳", factor: 1000, kind: "length" },
  { big: "ס״מ", small: "מ״מ", factor: 10, kind: "length" },
  { big: "ק״ג", small: "גרם", factor: 1000, kind: "weight" },
];
const num = (n: number) => n.toLocaleString("en-US");
export const estimateKey = (q: EstimateQuestion) => (q.kind === "pick" ? q.prompt : q.left + q.right);

/** A question is never asked twice in one run (`used` holds the keys of the earlier ones). */
export function estimateQuestion(level: number, rng: Rng, previous?: string, used?: ReadonlySet<string>): EstimateQuestion {
  return fresh<EstimateQuestion>(() => {
    if (level === 0) {
      const [text, n, unit] = pick(rng, LENGTHS);
      return { kind: "pick", prompt: text + " " + n + " ___", choices: shuffle(rng, ["ס״מ", "מ׳", "ק״מ"]), answer: unit, why: text + " " + n + " " + unit };
    }
    if (level === 1) {
      if (rng() < 0.65) {
        const [item, right, ...wrong] = pick(rng, WEIGHTS);
        return { kind: "pick", prompt: "מה המשקל של " + item + "?", choices: shuffle(rng, [right, ...wrong]), answer: right, why: "המשקל של " + item + " הוא בערך " + right };
      }
      const [text, n, unit] = pick(rng, LENGTHS);
      const other = (["ס״מ", "מ׳", "ק״מ"] as const).filter((u) => u !== unit);
      return { kind: "pick", prompt: "מה בערך " + text.replace(" הוא בערך", "").replace(" הוא", "") + "?", choices: shuffle(rng, [n + " " + unit, ...other.map((u) => n + " " + u)]), answer: n + " " + unit, why: text + " " + n + " " + unit };
    }
    const pair = pick(rng, UNIT_PAIRS);
    const big = int(rng, 1, 9);
    const deltas = [-pair.factor / 2, -pair.factor / 4, pair.factor / 4, pair.factor / 2, -pair.factor / 10, pair.factor / 10].filter(Number.isInteger);
    const small = rng() < 0.2 ? big * pair.factor : big * pair.factor + pick(rng, deltas);
    const bigSide = { text: num(big) + " " + pair.big, base: big * pair.factor };
    const smallSide = { text: num(small) + " " + pair.small, base: small };
    const [l, r] = rng() < 0.5 ? [bigSide, smallSide] : [smallSide, bigSide];
    const same = bigSide.text + " = " + num(bigSide.base) + " " + pair.small;
    return {
      kind: "compare",
      prompt: pair.kind === "length" ? "מה ארוך יותר?" : "מה כבד יותר?",
      left: l.text, right: r.text, leftBase: l.base, rightBase: r.base,
      answer: l.base === r.base ? "equal" : l.base > r.base ? "left" : "right",
      why: "המירו לאותה יחידה: " + same + (small === bigSide.base ? ". שניהם שווים" : (bigSide.base > small ? ", יותר מ־" : ", פחות מ־") + smallSide.text),
    };
  }, estimateKey, previous, used);
}
export const estimateSeconds = (level: number) => [15, 15, 18][Math.min(level, 2)];

/* ---------- Sharing with remainders ---------- */
export type Share = { q: number; r: number };
export type ShareQuestion = { total: number; groups: number; answer: Share; choices: Share[] };
export const sameShare = (a: Share, b: Share) => a.q === b.q && a.r === b.r;
/** The total split equally: each gets q and r are left over, with r smaller than the number of groups. */
export const shareOf = (total: number, groups: number): Share => ({ q: Math.floor(total / groups), r: total % groups });
export const shareKey = (q: ShareQuestion) => q.total + ":" + q.groups;

/** A treasure is never shared twice in one run, and two in a row never have the same number of coins. */
export function shareQuestion(level: number, rng: Rng, previous?: number, used?: ReadonlySet<string>): ShareQuestion {
  return fresh<ShareQuestion>(() => {
    const groups = level === 0 ? int(rng, 2, 5) : level === 1 ? int(rng, 2, 9) : int(rng, 3, 9);
    const q = level === 0 ? int(rng, 2, 5) : level === 1 ? int(rng, 2, 9) : int(rng, 4, 12);
    const r = level === 2 ? int(rng, 1, groups - 1) : int(rng, 0, groups - 1);
    const total = groups * q + r;
    if (total === previous || total > 99 || (level === 0 && total > 30)) return null;
    const answer = { q, r };
    // A remainder that is still big enough for one more round is the classic mistake.
    const near: Share[] = [{ q: q - 1, r: r + groups }, { q: q + 1, r }, { q, r: r + 1 }, { q, r: r - 1 }, { q: q - 1, r }];
    const wrong: Share[] = [];
    for (const c of near) if (c.q >= 0 && c.r >= 0 && !sameShare(c, answer) && !wrong.some((w) => sameShare(w, c))) wrong.push(c);
    const first = wrong[0].q === q - 1 && wrong[0].r === r + groups && q >= 1 ? [wrong[0]] : [];
    const rest = sample(rng, wrong.filter((w) => !first.includes(w)), 2 - first.length);
    return { total, groups, answer, choices: shuffle(rng, [answer, ...first, ...rest]) };
  }, shareKey, undefined, used);
}
/** The division as an exercise that reads left to right: "23 : 4 = 5 (שארית 3)". */
export const shareFact = (q: ShareQuestion) => ltr(q.total + " : " + q.groups + " = " + q.answer.q) + (q.answer.r ? " (שארית " + q.answer.r + ")" : "");
/** What is wrong with a chosen answer. */
export function shareWhy(q: ShareQuestion, c: Share): string {
  if (c.r >= q.groups) return "נשארו " + c.r + " מטבעות, ואפשר לתת לכל פיראט עוד אחד";
  return ltr(q.groups + " × " + c.q + " + " + c.r + " = " + (q.groups * c.q + c.r)) + ", ולא " + q.total + ". נכון: " + shareFact(q);
}
export const shareSeconds = (level: number) => [18, 20, 24][Math.min(level, 2)];

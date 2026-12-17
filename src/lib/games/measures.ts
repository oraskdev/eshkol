// Primary school measurement games: clocks, Israeli money, place value, estimating measures and sharing with remainders.
import { int, pick, sample, shuffle, type Rng } from "./rng";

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

export function clockQuestion(level: number, rng: Rng, previous?: ClockTime): { time: ClockTime; choices: ClockTime[] } {
  let time: ClockTime;
  do time = { h: int(rng, 1, 12), m: pick(rng, clockMinutes(level)) };
  while (previous && sameTime(time, previous));
  const { h, m } = time;
  // Typical mix-ups: the hour hand read one number off, or the right hour with the wrong minutes.
  const pool: ClockTime[] = [];
  for (const hh of [h, nextHour(h), prevHour(h)]) for (const mm of clockMinutes(level)) if (hh !== h || mm !== m) pool.push({ h: hh, m: mm });
  const wrong = shuffle(rng, pool);
  return { time, choices: shuffle(rng, [time, ...wrong.slice(0, level >= 2 ? 3 : 2)]) };
}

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
export function moneyFor(level: number): Money[] {
  const values = [[100, 200, 500, 1000], [100, 200, 500, 1000, 2000, 5000], [10, 50, 100, 200, 500, 1000, 2000]][Math.min(level, 2)];
  return MONEY.filter((m) => values.includes(m.value));
}
/** A price in agorot: whole shekels up to 19, then up to 99, then with agorot (multiples of 10). */
export function shopPrice(level: number, rng: Rng, previous?: number): number {
  for (;;) {
    const p = level === 0 ? int(rng, 3, 19) * 100 : level === 1 ? int(rng, 21, 99) * 100 : int(rng, 2, 40) * 100 + int(rng, 1, 9) * 10;
    if (p !== previous) return p;
  }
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

/* ---------- Place value ---------- */
export type PlaceTask = { target: number; places: number; prompt: string };
export const PLACE_NAMES = ["יחידות", "עשרות", "מאות", "אלפים"];
export const placeDigits = (n: number, places: number) => Array.from({ length: places }, (_, i) => Math.floor(n / 10 ** i) % 10);
export const placeValue = (counts: number[]) => counts.reduce((s, c, i) => s + c * 10 ** i, 0);

/** Two-digit numbers, then three digits with zeros, then four digits written as a mixed-up sum. */
export function placeTask(level: number, rng: Rng, previous?: number): PlaceTask {
  for (;;) {
    let target: number;
    const places = level + 2;
    if (level === 0) target = int(rng, 11, 99);
    else if (level === 1) {
      target = int(rng, 101, 999);
      if (rng() < 0.35) target -= (Math.floor(target / 10) % 10) * 10; // a zero in the tens, like 405
    } else target = int(rng, 1001, 9999);
    if (target === previous || target % 10 === 0 && level === 0) continue;
    let prompt = String(target);
    if (level === 2) {
      const parts = placeDigits(target, places).map((d, i) => d * 10 ** i).filter((v) => v > 0);
      prompt = shuffle(rng, parts).map((v) => v.toLocaleString("en-US")).join(" + ");
    }
    return { target, places, prompt };
  }
}
export const placeSeconds = (level: number) => [20, 25, 30][Math.min(level, 2)];

/* ---------- Estimating measures ---------- */
export type EstimateQuestion =
  | { kind: "pick"; prompt: string; choices: string[]; answer: string }
  | { kind: "compare"; prompt: string; left: string; right: string; answer: "left" | "right" | "equal"; leftBase: number; rightBase: number };

/** A sentence with a gap, the number, and the one sensible unit out of cm, m and km. */
export const LENGTHS: [string, number, "ס״מ" | "מ׳" | "ק״מ"][] = [
  ["אורך עיפרון חדש הוא בערך", 18, "ס״מ"],
  ["אורך מחק הוא בערך", 5, "ס״מ"],
  ["אורך מזלג הוא בערך", 20, "ס״מ"],
  ["גובה של ילד בכיתה ג׳ הוא בערך", 130, "ס״מ"],
  ["אורך ספר לימוד הוא בערך", 28, "ס״מ"],
  ["גובה דלת הוא בערך", 2, "מ׳"],
  ["אורך מיטה הוא בערך", 2, "מ׳"],
  ["אורך אוטובוס עירוני הוא בערך", 12, "מ׳"],
  ["אורך בריכה אולימפית הוא", 50, "מ׳"],
  ["אורך מגרש כדורגל הוא בערך", 100, "מ׳"],
  ["המרחק מתל אביב לירושלים בכביש הוא בערך", 60, "ק״מ"],
  ["המרחק מבאר שבע לאילת בכביש הוא בערך", 240, "ק״מ"],
  ["מרחק שהולכים ברגל בשעה אחת הוא בערך", 5, "ק״מ"],
  ["אורך חוף הים התיכון של ישראל הוא בערך", 190, "ק״מ"],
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
];
/** Unit pairs: the big unit, the small unit and how many small units are in one big one. */
export const UNIT_PAIRS: { big: string; small: string; factor: number; kind: "length" | "weight" }[] = [
  { big: "מ׳", small: "ס״מ", factor: 100, kind: "length" },
  { big: "ק״מ", small: "מ׳", factor: 1000, kind: "length" },
  { big: "ס״מ", small: "מ״מ", factor: 10, kind: "length" },
  { big: "ק״ג", small: "גרם", factor: 1000, kind: "weight" },
];
const num = (n: number) => n.toLocaleString("en-US");

export function estimateQuestion(level: number, rng: Rng, previous?: string): EstimateQuestion {
  for (;;) {
    let q: EstimateQuestion;
    if (level === 0) {
      const [text, n, unit] = pick(rng, LENGTHS);
      q = { kind: "pick", prompt: text + " " + n + " ___", choices: shuffle(rng, ["ס״מ", "מ׳", "ק״מ"]), answer: unit };
    } else if (level === 1) {
      if (rng() < 0.65) {
        const [item, right, ...wrong] = pick(rng, WEIGHTS);
        q = { kind: "pick", prompt: "כמה שוקל " + item + "?", choices: shuffle(rng, [right, ...wrong]), answer: right };
      } else {
        const [text, n, unit] = pick(rng, LENGTHS);
        const other = (["ס״מ", "מ׳", "ק״מ"] as const).filter((u) => u !== unit);
        q = { kind: "pick", prompt: "מה בערך " + text.replace(" הוא בערך", "").replace(" הוא", "") + "?", choices: shuffle(rng, [n + " " + unit, ...other.map((u) => n + " " + u)]), answer: n + " " + unit };
      }
    } else {
      const pair = pick(rng, UNIT_PAIRS);
      const big = int(rng, 1, 9);
      const deltas = [-pair.factor / 2, -pair.factor / 4, pair.factor / 4, pair.factor / 2, -pair.factor / 10, pair.factor / 10].filter(Number.isInteger);
      const small = rng() < 0.2 ? big * pair.factor : big * pair.factor + pick(rng, deltas);
      const bigSide = { text: num(big) + " " + pair.big, base: big * pair.factor };
      const smallSide = { text: num(small) + " " + pair.small, base: small };
      const [l, r] = rng() < 0.5 ? [bigSide, smallSide] : [smallSide, bigSide];
      q = {
        kind: "compare",
        prompt: pair.kind === "length" ? "מה ארוך יותר?" : "מה כבד יותר?",
        left: l.text, right: r.text, leftBase: l.base, rightBase: r.base,
        answer: l.base === r.base ? "equal" : l.base > r.base ? "left" : "right",
      };
    }
    const key = q.kind === "pick" ? q.prompt : q.left + q.right;
    if (key !== previous) return q;
  }
}
export const estimateKey = (q: EstimateQuestion) => (q.kind === "pick" ? q.prompt : q.left + q.right);
export const estimateSeconds = (level: number) => [12, 12, 14][Math.min(level, 2)];

/* ---------- Sharing with remainders ---------- */
export type Share = { q: number; r: number };
export type ShareQuestion = { total: number; groups: number; answer: Share; choices: Share[] };
export const sameShare = (a: Share, b: Share) => a.q === b.q && a.r === b.r;
/** The total split equally: each gets q and r are left over, with r smaller than the number of groups. */
export const shareOf = (total: number, groups: number): Share => ({ q: Math.floor(total / groups), r: total % groups });

export function shareQuestion(level: number, rng: Rng, previous?: number): ShareQuestion {
  for (;;) {
    const groups = level === 0 ? int(rng, 2, 5) : level === 1 ? int(rng, 2, 9) : int(rng, 3, 9);
    const q = level === 0 ? int(rng, 2, 5) : level === 1 ? int(rng, 2, 9) : int(rng, 4, 12);
    const r = level === 2 ? int(rng, 1, groups - 1) : int(rng, 0, groups - 1);
    const total = groups * q + r;
    if (total === previous || total > 99 || (level === 0 && total > 30)) continue;
    const answer = { q, r };
    // A remainder that is still big enough for one more round is the classic mistake.
    const near: Share[] = [{ q: q - 1, r: r + groups }, { q: q + 1, r }, { q, r: r + 1 }, { q, r: r - 1 }, { q: q - 1, r }];
    const wrong: Share[] = [];
    for (const c of near) if (c.q >= 0 && c.r >= 0 && !sameShare(c, answer) && !wrong.some((w) => sameShare(w, c))) wrong.push(c);
    const first = wrong[0].q === q - 1 && wrong[0].r === r + groups && q >= 1 ? [wrong[0]] : [];
    const rest = sample(rng, wrong.filter((w) => !first.includes(w)), 2 - first.length);
    return { total, groups, answer, choices: shuffle(rng, [answer, ...first, ...rest]) };
  }
}
export const shareSeconds = (level: number) => [16, 14, 14][Math.min(level, 2)];

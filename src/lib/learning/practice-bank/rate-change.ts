import type { Family } from "./core";

// Paired rates, a final rate with relative growth, and counts from unequal cohorts.
// All relative changes have a nonzero base and an exact whole-percent answer.
const rises = [[0, 14], [24, 36], [55, 66], [32, 40], [65, 78], [72, 81]] as const;
const falls = [[80, 60], [50, 45], [75, 45], [60, 48], [40, 20], [25, 10]] as const;
const growth = [[48, 20], [75, 25], [42, 50], [55, 10], [84, 40], [78, 30]] as const;
const groups = [[30, 100, 20, 50], [45, 150, 42, 120], [32, 80, 60, 120],
  [70, 200, 54, 120], [18, 60, 36, 90], [25, 50, 48, 80]] as const;

export const rateChange: Family = {
  id: "rate-change",
  lessons: ["absolute-relative-change"],
  skill: "נקודות אחוז ושינוי יחסי",
  count: rises.length + falls.length + growth.length + groups.length,
  cap: 1,
  make(r) {
    const ctx = r.int(0, 3);
    if (ctx === 0) {
      const [a, b] = r.pick(rises);
      const delta = b - a;
      return { ctx, core: [a, b], params: { _kind: "points", a, b },
        prompt: `שיעור התלמידים שמגיעים באופניים עלה מ־${a}% ל־${b}%. בכמה נקודות אחוז עלה השיעור?`,
        answer: `השיעור עלה ב־${delta} נקודות אחוז.`, value: String(delta),
        why: `מחסרים את השיעור הקודם מהחדש. ${b} − ${a} = ${delta}. ` +
          (a ? "כדי לחשב עלייה יחסית היינו מחלקים את ההפרש בשיעור הקודם." :
            "אפשר למדוד את ההפרש בנקודות אחוז גם כשהשיעור ההתחלתי אפס. במקרה הזה אי אפשר לחלק בשיעור ההתחלתי כדי לחשב שינוי יחסי.") };
    }
    if (ctx === 1) {
      const [a, b] = r.pick(falls);
      const delta = a - b, pct = 100 * delta / a;
      return { ctx, core: [a, b], params: { _kind: "decline", a, b },
        prompt: `שיעור הספרים שהוחזרו באיחור ירד מ־${a}% ל־${b}%. בכמה אחוזים ירד השיעור ביחס לשיעור הקודם? כתבו את גודל הירידה כמספר חיובי.`,
        answer: `הירידה היחסית היא ${pct}%.`, value: String(pct),
        why: `הפער הוא ${a} − ${b} = ${delta} נקודות אחוז. כדי לדעת איזה חלק מהשיעור הקודם נגרע, מחשבים ${delta} ÷ ${a} × 100 = ${pct}.` };
    }
    if (ctx === 2) {
      const [end, pct] = r.pick(growth);
      const start = end * 100 / (100 + pct);
      return { ctx, core: [end, pct], params: { _kind: "baseline", end, pct },
        prompt: `שיעור ההשתתפות בחוגי הספורט עלה ב־${pct}% ביחס לשנה שעברה והגיע ל־${end}%. מה היה שיעור ההשתתפות בשנה שעברה, באחוזים?`,
        answer: `בשנה שעברה השתתפו ${start}% מהתלמידים.`, value: String(start),
        why: `השיעור החדש הוא ${100 + pct}% מהשיעור הישן. חוזרים לבסיס בעזרת חילוק. ${end} × 100 ÷ ${100 + pct} = ${start}. הפער הוא ${end - start} נקודות אחוז.` };
    }
    const [a, n, b, m] = r.pick(groups);
    const before = 100 * a / n, after = 100 * b / m, delta = after - before;
    return { ctx, core: [a, n, b, m], params: { _kind: "cohorts", a, n, b, m },
      prompt: `בסקר הראשון בחרו ${a} מתוך ${n} משיבים ביום טיול. בסקר השני בחרו בו ${b} מתוך ${m}. בכמה נקודות אחוז עלה שיעור הבוחרים בטיול?`,
      answer: `שיעור התמיכה עלה ב־${delta} נקודות אחוז.`, value: String(delta),
      why: `בכל סקר מחלקים במספר המשיבים שלו. בסקר הראשון ${a} ÷ ${n} × 100 = ${before}. בשני ${b} ÷ ${m} × 100 = ${after}. הפער הוא ${after} − ${before} = ${delta} נקודות אחוז. ` +
        (a > b ? "מספר התומכים ירד, אבל חלקם בקבוצה גדל." : "כאן גם מספר התומכים וגם חלקם בקבוצה גדלו.") };
  },
};

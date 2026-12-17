import { frac, gcd, lcm, money, num, twoNames, type Family } from "./core";

function mixedText(n: number, d: number) {
  const g = gcd(n, d), a = n / g, b = d / g;
  if (a < b) return `${a}/${b}`;
  const w = Math.floor(a / b), rem = a % b;
  return rem === 0 ? String(w) : `${w} ו־${rem}/${b}`;
}

export const middleFamilies: Family[] = [
  {
    id: "fraction-of-quantity",
    skill: "שבר מכמות",
    lessons: ["fraction-of-a-set-counters", "whole-from-unit-fraction", "kg-half-of-a-set", "fraction-units-and-wholes"],
    count: 1200,
    make(r) {
      const d = r.int(2, 10), n = r.int(1, d - 1), k = r.int(2, 15), N = d * k, res = n * k;
      const [x] = twoNames(r);
      const [prompt, ctx] = r.choose([
        `בכיתה ${N} תלמידים, ו־${n}/${d} מהם הגיעו באופניים. כמה תלמידים הגיעו באופניים?`,
        `ל${x} יש ${N} קלפים, ו־${n}/${d} מהם קלפי כדורגל. כמה קלפי כדורגל יש?`,
        `חשבו ${n}/${d} מתוך ${N}.`,
        `בדרך של ${N} ק״מ עברו כבר ${n}/${d} מהדרך. כמה ק״מ עברו?`,
      ]);
      return {
        ctx, core: [n, d, N], prompt, answer: `${res}`, value: String(res),
        why: `מחלקים קודם ל־${d} חלקים שווים: ${N} ÷ ${d} = ${k}. ${n === 1 ? `לוקחים חלק אחד, ולכן התשובה ${res}.` : `לוקחים ${n} חלקים כאלה: ${n} × ${k} = ${res}.`}`,
        params: { n, d, N },
      };
    },
  },
  {
    id: "equivalent-fractions",
    skill: "שברים שקולים",
    lessons: ["equivalent-fractions-number-line", "fraction-benchmark"],
    count: 720,
    make(r) {
      let a = 0, b = 0;
      do { b = r.int(2, 12); a = r.int(1, b - 1); } while (gcd(a, b) !== 1);
      const k = r.int(2, 9), c = b * k, x = a * k;
      const [prompt, ctx] = r.choose([
        `השלימו את המונה החסר: ${a}/${b} = ?/${c}`,
        `פיצה חולקה ל־${b} חלקים ואכלו ${a} מהם. אילו הייתה מחולקת ל־${c} חלקים שווים, כמה חלקים היו צריכים לאכול כדי לאכול אותה כמות?`,
      ]);
      return {
        ctx, core: [a, b, c], prompt, answer: `${x}/${c}`, value: String(x),
        why: `המכנה גדל מ־${b} ל־${c}, כלומר הוכפל ב־${k}. כדי שהשבר לא ישתנה כופלים גם את המונה ב־${k}: ${a} × ${k} = ${x}.`,
        params: { a, b, c },
      };
    },
  },
  {
    id: "add-unlike-fractions",
    skill: "חיבור שברים במכנים שונים",
    lessons: ["add-fractions-unlike-denominators", "mixed-number-improper-fraction"],
    count: 1500,
    make(r) {
      let b = 0, d = 0;
      do { b = r.int(2, 12); d = r.int(2, 12); } while (b === d);
      let a = 0, c = 0;
      do { a = r.int(1, b - 1); c = r.int(1, d - 1); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1);
      const m = lcm(b, d);
      const na = a * (m / b), nc = c * (m / d), sum = na + nc;
      const [prompt, ctx] = r.choose([
        `חשבו וצמצמו: ${a}/${b} + ${c}/${d}`,
        `בבוקר שתו ${a}/${b} ליטר מיץ ובצהריים עוד ${c}/${d} ליטר. כמה ליטר מיץ שתו בסך הכול?`,
        `צבעו ${a}/${b} מהקיר ביום הראשון ו־${c}/${d} מהקיר ביום השני. איזה חלק מהקיר נצבע?`,
      ]);
      const res = frac(sum, m);
      return {
        ctx, core: [a, b, c, d], prompt,
        answer: sum > m ? `${res} (${mixedText(sum, m)})` : res,
        value: res,
        why: `מכנה משותף ל־${b} ול־${d} הוא ${m}. ${a}/${b} = ${na}/${m}, ו־${c}/${d} = ${nc}/${m}. מחברים מונים: ${na}/${m} + ${nc}/${m} = ${sum}/${m}${res !== `${sum}/${m}` ? `, ובצמצום ${res}` : ""}.`,
        params: { a, b, c, d },
      };
    },
  },
  {
    id: "mixed-to-improper",
    skill: "מספר מעורב ושבר מדומה",
    lessons: ["mixed-number-improper-fraction"],
    count: 1000,
    make(r) {
      const d = r.int(2, 12), w = r.int(1, 15), n = r.int(1, d - 1), top = w * d + n;
      const dir = r.int(0, 1);
      if (dir === 0) {
        const [prompt, ctx] = r.choose([
          `כתבו את המספר המעורב ${w} ו־${n}/${d} כשבר מדומה.`,
          `במטבח יש ${w} עוגות שלמות ועוד ${n}/${d} עוגה. כל עוגה חתוכה ל־${d} פרוסות. כמה פרוסות יש בסך הכול?`,
        ]);
        return {
          ctx, core: [0, w, n, d], prompt,
          answer: ctx === 0 ? `${top}/${d}` : `${top} פרוסות (${top}/${d})`,
          value: ctx === 0 ? `${top}/${d}` : String(top),
          why: `בכל שלם יש ${d} חלקים, ולכן ב־${w} שלמים יש ${w} × ${d} = ${w * d} חלקים. מוסיפים ${n}: ${w * d} + ${n} = ${top}, כלומר ${top}/${d}.`,
          params: { w, n, d, _dir: ctx === 0 ? "to-improper" : "slices" },
        };
      }
      return {
        ctx: 2, core: [1, top, d], prompt: `כתבו את ${top}/${d} כמספר מעורב.`,
        answer: `${w} ו־${n}/${d}`, value: `${w} ${n}/${d}`,
        why: `${top} ÷ ${d} = ${w} ונשארו ${n}, כי ${w} × ${d} = ${w * d}. לכן ${top}/${d} = ${w} ו־${n}/${d}.`,
        params: { top, d, _dir: "to-mixed" },
      };
    },
  },
  {
    id: "decimal-powers-of-ten",
    skill: "כפל וחילוק עשרוני ב־10, 100, 1000",
    lessons: ["decimal-times-ten-hundred-thousand", "decimal-place-workshop"],
    count: 1000,
    make(r) {
      const p = r.pick([10, 100, 1000] as const), mult = r.int(0, 1) === 0;
      const x = r.int(101, 99999) / r.pick([10, 100, 1000] as const);
      const res = mult ? x * p : x / p;
      const zeros = String(p).length - 1;
      const [prompt, ctx] = r.choose(mult
        ? [`חשבו: ${dec(x)} × ${p}`, `חבילה שוקלת ${dec(x)} ק״ג. כמה שוקלות ${p} חבילות כאלה?`]
        : [`חשבו: ${dec(x)} ÷ ${p}`, `${dec(x)} ליטר מים מחולקים שווה בשווה ל־${p} בקבוקים. כמה ליטר בכל בקבוק?`]);
      const exact = String(Math.round(res * 1e6) / 1e6);
      return {
        ctx: (mult ? 0 : 2) + ctx, core: [x, p, mult ? 1 : 0], prompt,
        answer: exact, value: exact,
        why: `${mult ? "בכפל" : "בחילוק"} ב־${p} כל ספרה זזה ${zeros} ${zeros === 1 ? "מקום" : "מקומות"} ${mult ? "שמאלה (המספר גדל)" : "ימינה (המספר קטן)"}, כאילו הנקודה העשרונית זזה ${zeros === 1 ? "מקום אחד" : zeros + " מקומות"} ${mult ? "ימינה" : "שמאלה"}. כך ${dec(x)} ${mult ? "×" : "÷"} ${p} = ${exact}.`,
        params: { x: dec(x), p, op: mult ? "mul" : "div" },
      };
    },
  },
  {
    id: "decimal-compare",
    skill: "השוואת מספרים עשרוניים",
    lessons: ["decimal-comparison", "decimal-place-workshop"],
    count: 900,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(1, 999) / r.pick([10, 100, 1000] as const); b = r.int(1, 999) / r.pick([10, 100, 1000] as const); }
      while (a === b || Math.floor(a) !== Math.floor(b));
      const big = Math.max(a, b);
      const [prompt, ctx] = r.choose([
        `איזה מספר גדול יותר: ${num3(a)} או ${num3(b)}?`,
        `בתחרות קפיצה נמדדו ${num3(a)} מטרים ו־${num3(b)} מטרים. איזו קפיצה ארוכה יותר?`,
      ]);
      const pa = pad(a), pb = pad(b);
      return {
        ctx, core: [a, b], prompt, answer: num3(big), value: num3(big),
        why: `משלימים לאותו מספר ספרות אחרי הנקודה: ${pa} ו־${pb}. משווים ספרה אחר ספרה משמאל לימין, ולכן ${num3(big)} גדול יותר.`,
        params: { a: num3(a), b: num3(b) },
      };
    },
  },
  {
    id: "shekels-agorot-change",
    skill: "עודף בשקלים ובאגורות",
    lessons: ["shekels-agorot-change", "round-up-enough-money"],
    count: 1200,
    make(r) {
      const bill = r.pick([10, 20, 50, 100] as const);
      const cents = r.int(Math.max(11, bill * 2), bill * 10 - 1) * 10;
      const price = cents / 100, ch = (bill * 100 - cents) / 100;
      const item = r.pick(["מחברת", "עט", "חטיף", "כיכר לחם", "בקבוק מים", "מחק", "סרגל", "גלידה"] as const);
      const [prompt, ctx] = r.choose([
        `${item} עולה ${money(price)} ₪. שילמו ב־${bill} ₪. כמה עודף מקבלים?`,
        `קנו ${item} ב־${money(price)} ₪ ונתנו ${bill} ₪. כמה כסף יחזירו?`,
      ]);
      const up = Math.ceil(price);
      return {
        ctx, core: [bill, cents], prompt, answer: `${money(ch)} ₪`, value: money(ch),
        why: up === price
          ? `${bill} − ${money(price)} = ${money(ch)} ₪.`
          : `משלימים קודם לשקל שלם: מ־${money(price)} עד ${up} חסרות ${Math.round((up - price) * 100)} אגורות. מ־${up} עד ${bill} עוד ${bill - up} ₪. יחד ${money(ch)} ₪.`,
        params: { bill, price: money(price) },
      };
    },
  },
  {
    id: "greatest-common-divisor-cut",
    skill: "מחלק משותף גדול ביותר",
    lessons: ["cut-with-greatest-common-divisor", "sieve-primes-to-fifty"],
    count: 1000,
    make(r) {
      let a = 0, b = 0, g = 0;
      do { g = r.int(2, 15); a = g * r.int(2, 12); b = g * r.int(2, 12); } while (a === b || gcd(a, b) !== g);
      const [prompt, ctx] = r.choose([
        `יש שני חבלים, באורך ${a} ס״מ ובאורך ${b} ס״מ. רוצים לחתוך את שניהם לחתיכות שוות באורך הגדול ביותר האפשרי, בלי שאריות. מה אורך כל חתיכה?`,
        `יש ${a} עפרונות ו־${b} מחקים. רוצים להכין כמה שיותר ערכות זהות ולהשתמש בכולם. כמה ערכות אפשר להכין?`,
        `מצאו את המחלק המשותף הגדול ביותר של ${a} ו־${b}.`,
      ]);
      return {
        ctx, core: [a, b], prompt, answer: `${g}`, value: String(g),
        why: `${g} מחלק את ${a} (${a} ÷ ${g} = ${a / g}) ואת ${b} (${b} ÷ ${g} = ${b / g}). ל־${a / g} ול־${b / g} אין מחלק משותף גדול מ־1, ולכן ${g} הוא הגדול ביותר.`,
        params: { a, b },
      };
    },
  },
  {
    id: "divisibility-missing-digit",
    skill: "סימני התחלקות ב־3 וב־9",
    lessons: ["divisibility-sum-of-digits"],
    count: 1000,
    make(r) {
      const by = r.pick([3, 9] as const), len = r.int(3, 5);
      const digits = Array.from({ length: len }, (_, i) => (i === 0 ? r.int(1, 9) : r.int(0, 9)));
      const pos = r.int(1, len - 1);
      const known = digits.reduce((s, d, i) => (i === pos ? s : s + d), 0);
      const x = (by - (known % by)) % by;
      const shown = digits.map((d, i) => (i === pos ? "_" : String(d))).join("");
      const [prompt, ctx] = r.choose([
        `איזו ספרה, הקטנה ביותר האפשרית, צריך לכתוב במקום הקו כדי ש־${shown} יתחלק ב־${by}?`,
        `במנעול מספר שמתחלק ב־${by}, וספרה אחת נמחקה: ${shown}. מה הספרה הקטנה ביותר שיכולה להתאים?`,
      ]);
      return {
        ctx, core: [shown, by], prompt, answer: `${x}`, value: String(x),
        why: `מספר מתחלק ב־${by} כשסכום ספרותיו מתחלק ב־${by}. סכום הספרות הידועות הוא ${known}. הכפולה הקרובה של ${by} שאינה קטנה מ־${known} היא ${known + x}, ולכן חסרה הספרה ${x}.`,
        params: { shown, by },
      };
    },
  },
  {
    id: "prime-factorization",
    skill: "פירוק לגורמים ראשוניים",
    lessons: ["prime-factor-tree", "sieve-primes-to-fifty"],
    count: 420,
    make(r) {
      const primes = [2, 2, 2, 3, 3, 5, 7, 11, 13];
      let n = 1;
      const fs: number[] = [];
      const k = r.int(3, 5);
      while (fs.length < k) { const p = r.pick(primes); if (n * p > 2000) break; n *= p; fs.push(p); }
      if (fs.length < 3) return this.make.call(this, r);
      fs.sort((a, b) => a - b);
      const [prompt, ctx] = r.choose([
        `פרקו את ${n} לגורמים ראשוניים.`,
        `כתבו את ${n} כמכפלה של מספרים ראשוניים בלבד.`,
      ]);
      const steps: string[] = [];
      let m = n;
      for (const p of fs) { steps.push(`${m} ÷ ${p} = ${m / p}`); m /= p; }
      return {
        ctx, core: [n], prompt, answer: fs.join(" × "), value: fs.join("×"),
        why: `מחלקים שוב ושוב בראשוני הקטן ביותר שמחלק: ${steps.join(", ")}. לכן ${n} = ${fs.join(" × ")}.`,
        params: { n },
      };
    },
  },
  {
    id: "triangle-area",
    skill: "שטח משולש",
    lessons: ["triangle-area-half-rectangle", "grid-triangle-enclosing-rectangle", "trapezoid-area-two-triangles"],
    count: 1200,
    make(r) {
      const b = r.int(3, 40), h = r.int(2, 30), a = (b * h) / 2;
      const [prompt, ctx] = r.choose([
        `מה שטח משולש שבסיסו ${b} ס״מ והגובה אליו ${h} ס״מ?`,
        `מפרש של סירה הוא משולש עם בסיס של ${b} מטרים וגובה של ${h} מטרים. כמה מטרים רבועים של בד יש במפרש?`,
        `ערוגה משולשת: הצלע לאורך הגדר ${b} מטרים, והמרחק מהגדר לקודקוד הרחוק ${h} מטרים. מה שטח הערוגה?`,
      ]);
      return {
        ctx, core: [b, h], prompt, answer: num(a), value: num(a),
        why: `המשולש הוא חצי ממלבן של ${b} על ${h}: ${b} × ${h} = ${b * h}, וחצי מזה ${num(a)}.`,
        params: { b, h },
      };
    },
  },
  {
    id: "triangle-third-angle",
    skill: "סכום הזוויות במשולש",
    lessons: ["triangle-angle-sum-tear", "right-triangle-acute-angles-sum", "isosceles-base"],
    count: 1200,
    make(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const a = r.int(15, 120), b = r.int(15, 165 - a), c = 180 - a - b;
        const [prompt, ctx] = r.choose([
          `במשולש יש זוויות של ${a}° ושל ${b}°. מה גודל הזווית השלישית?`,
          `שתי זוויות של משולש הן ${a}° ו־${b}°. כמה מעלות יש בזווית הנותרת?`,
        ]);
        return { ctx, core: [0, a, b], prompt, answer: `${c}°`, value: String(c),
          why: `סכום הזוויות במשולש הוא 180°. ${a} + ${b} = ${a + b}, ו־180 − ${a + b} = ${c}.`, params: { a, b, _kind: "any" } };
      }
      if (kind === 1) {
        const a = r.int(10, 80), c = 90 - a;
        return { ctx: 2, core: [1, a], prompt: `במשולש ישר־זווית אחת הזוויות החדות היא ${a}°. מה גודל הזווית החדה השנייה?`,
          answer: `${c}°`, value: String(c), why: `הזווית הישרה היא 90°, ולכן שתי החדות יחד הן 90°. 90 − ${a} = ${c}.`, params: { a, _kind: "right" } };
      }
      const top = r.int(10, 160);
      if (top % 2 !== 0) return this.make.call(this, r);
      const base = (180 - top) / 2;
      return { ctx: 3, core: [2, top], prompt: `במשולש שווה־שוקיים זווית הראש היא ${top}°. מה גודל כל אחת מזוויות הבסיס?`,
        answer: `${base}°`, value: num(base), why: `זוויות הבסיס שוות. 180 − ${top} = ${180 - top}, ומחלקים לשתיים: ${num(base)}.`, params: { top, _kind: "isosceles" } };
    },
  },
  {
    id: "angles-line-point",
    skill: "זוויות על ישר וסביב נקודה",
    lessons: ["line-angles-180", "point-angles-360", "complementary-angles-right-corner", "clock-hands-angle-types"],
    count: 1200,
    make(r) {
      const total = r.pick([90, 180, 360] as const);
      const parts = total === 360 ? 3 : r.int(1, 2);
      const known: number[] = [];
      let left = total;
      for (let i = 0; i < parts; i++) { const v = r.int(5, Math.max(6, left - 5 * (parts - i))); known.push(v); left -= v; }
      if (left < 5) return this.make.call(this, r);
      const where = total === 90 ? "יחד יוצרות זווית ישרה" : total === 180 ? "נמצאות על קו ישר" : "מקיפות נקודה אחת";
      const prompt = `${known.length === 1 ? "הזווית" : "הזוויות"} ${known.map(v => v + "°").join(", ")} וזווית נוספת ${where}. מה גודל הזווית הנוספת?`;
      return {
        ctx: total, core: [total, ...known], prompt, answer: `${left}°`, value: String(left),
        why: `זוויות ש${where.replace("יחד ", "")} מסתכמות ב־${total}°. ${known.join(" + ")} = ${total - left}, ו־${total} − ${total - left} = ${left}.`,
        params: { _total: total, known: known.join(",") },
      };
    },
  },
  {
    id: "box-volume-surface",
    skill: "נפח ושטח פנים של תיבה",
    lessons: ["same-volume-cube-boxes", "box-surface-area-wrap", "prism-net-area", "cuboid-net-matching-pairs"],
    count: 1500,
    make(r) {
      const a = r.int(2, 20), b = r.int(2, 15), c = r.int(2, 12), vol = r.int(0, 1) === 0;
      if (vol) {
        const v = a * b * c;
        const [prompt, ctx] = r.choose([
          `מה הנפח של תיבה שמידותיה ${a} ס״מ, ${b} ס״מ ו־${c} ס״מ?`,
          `אקווריום בצורת תיבה: אורך ${a} ס״מ, רוחב ${b} ס״מ וגובה ${c} ס״מ. כמה סנטימטרים מעוקבים של מים נכנסים בו?`,
        ]);
        return { ctx, core: [0, a, b, c], prompt, answer: `${v} סמ״ק`, value: String(v),
          why: `נפח תיבה הוא אורך × רוחב × גובה: ${a} × ${b} = ${a * b}, ו־${a * b} × ${c} = ${v}.`, params: { a, b, c, _kind: "volume" } };
      }
      const s = 2 * (a * b + a * c + b * c);
      const [prompt, ctx] = r.choose([
        `מה שטח הפנים של תיבה שמידותיה ${a} ס״מ, ${b} ס״מ ו־${c} ס״מ?`,
        `עוטפים מתנה בצורת תיבה של ${a} על ${b} על ${c} ס״מ, בלי חפיפות. כמה סנטימטרים רבועים של נייר צריך?`,
      ]);
      return { ctx: ctx + 2, core: [1, a, b, c], prompt, answer: `${s} סמ״ר`, value: String(s),
        why: `לתיבה שלושה זוגות של פאות: ${a} × ${b} = ${a * b}, ${a} × ${c} = ${a * c}, ${b} × ${c} = ${b * c}. שלוש הפאות השונות יחד: ${a * b + a * c + b * c}. לכל פאה יש פאה זהה מולה, ולכן כופלים ב־2: ${s}.`, params: { a, b, c, _kind: "surface" } };
    },
  },
  {
    id: "circle-circumference",
    skill: "היקף מעגל",
    lessons: ["wheel-circumference-distance", "radius-diameter-compass", "diameter-longest-chord"],
    count: 1000,
    make(r) {
      const d = r.int(2, 120), turns = r.int(1, 20), kind = r.int(0, 1);
      const c = Math.round(3.14 * d * 100) / 100;
      if (kind === 0) {
        const [prompt, ctx] = r.choose([
          `מה היקף מעגל שקוטרו ${d} ס״מ? השתמשו ב־π ≈ 3.14.`,
          `מה היקף מעגל שרדיוסו ${num(d / 2)} ס״מ? השתמשו ב־π ≈ 3.14.`,
        ]);
        return { ctx, core: [0, d, ctx], prompt, answer: `${num(c)} ס״מ`, value: num(c),
          why: `${ctx === 1 ? `הקוטר כפול מהרדיוס: ${num(d / 2)} × 2 = ${d}. ` : ""}היקף = π × קוטר ≈ 3.14 × ${d} = ${num(c)}.`, params: ctx === 0 ? { d, _kind: "c" } : { radius: num(d / 2), _kind: "c-r" } };
      }
      const dist = Math.round(c * turns * 100) / 100;
      return { ctx: 2, core: [1, d, turns], prompt: `לגלגל יש קוטר של ${d} ס״מ. כמה סנטימטרים יתקדם הגלגל אחרי ${turns} סיבובים שלמים? השתמשו ב־π ≈ 3.14.`,
        answer: `${num(dist)} ס״מ`, value: num(dist),
        why: `בכל סיבוב הגלגל מתקדם כאורך ההיקף: 3.14 × ${d} = ${num(c)} ס״מ. ב־${turns} סיבובים: ${num(c)} × ${turns} = ${num(dist)}.`, params: { d, turns, _kind: "wheel" } };
    },
  },
  {
    id: "circle-area",
    skill: "שטח עיגול",
    lessons: ["circle-area-radius", "ring-area-annulus", "sector-area-arc-length"],
    count: 330,
    make(r) {
      const rad = r.int(1, 120), a = Math.round(3.14 * rad * rad * 100) / 100;
      const [prompt, ctx] = r.choose([
        `מה שטח עיגול שרדיוסו ${rad} ס״מ? השתמשו ב־π ≈ 3.14.`,
        `ממטרה משקה עיגול ברדיוס ${rad} מטרים. מה שטח הדשא שהיא משקה? השתמשו ב־π ≈ 3.14.`,
        `מה שטח עיגול שקוטרו ${rad * 2} ס״מ? השתמשו ב־π ≈ 3.14.`,
      ]);
      return {
        ctx, core: [rad, ctx === 2 ? 1 : 0], prompt, answer: num(a), value: num(a),
        why: `${ctx === 2 ? `הרדיוס הוא חצי מהקוטר: ${rad * 2} ÷ 2 = ${rad}. ` : ""}שטח = π × רדיוס² ≈ 3.14 × ${rad} × ${rad} = 3.14 × ${rad * rad} = ${num(a)}.`,
        params: ctx === 2 ? { diameter: rad * 2 } : { rad },
      };
    },
  },
  {
    id: "order-of-operations",
    skill: "סדר פעולות חשבון",
    lessons: ["operation-grouping"],
    count: 1200,
    make(r) {
      const a = r.int(2, 30), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 9), e = r.int(1, 20);
      const form = r.int(0, 3);
      let expr = "", res = 0, why = "";
      if (form === 0) { expr = `${a} + ${b} × ${c}`; res = a + b * c; why = `קודם כפל: ${b} × ${c} = ${b * c}. אחר כך חיבור: ${a} + ${b * c} = ${res}.`; }
      else if (form === 1) { expr = `(${a} + ${b}) × ${c}`; res = (a + b) * c; why = `קודם הסוגריים: ${a} + ${b} = ${a + b}. אחר כך כפל: ${a + b} × ${c} = ${res}.`; }
      else if (form === 2) { const q = b * d; expr = `${a} + ${q} ÷ ${b} − ${Math.min(e, a)}`; res = a + d - Math.min(e, a); why = `קודם חילוק: ${q} ÷ ${b} = ${d}. אחר כך משמאל לימין: ${a} + ${d} = ${a + d}, ו־${a + d} − ${Math.min(e, a)} = ${res}.`; }
      else { expr = `${b} × ${c} − ${d} × ${Math.min(e, 9)}`; res = b * c - d * Math.min(e, 9); why = `קודם שני הכפלים: ${b} × ${c} = ${b * c}, ו־${d} × ${Math.min(e, 9)} = ${d * Math.min(e, 9)}. ההפרש: ${b * c} − ${d * Math.min(e, 9)} = ${res}.`; }
      return {
        ctx: form, core: [expr], prompt: `חשבו לפי סדר הפעולות: ${expr}`, answer: String(res), value: String(res), why,
        params: { expr: expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-") },
      };
    },
  },
  {
    id: "ratio-split",
    skill: "חלוקה ביחס",
    lessons: ["ratio-and-reference-whole", "proportional-table-straight-line"],
    count: 1200,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(1, 9); b = r.int(1, 9); } while (a === b || gcd(a, b) !== 1);
      const k = r.int(2, 25), total = (a + b) * k;
      const [x, y] = twoNames(r);
      const [prompt, ctx] = r.choose([
        `מחלקים ${total} ₪ בין ${x} ל${y} ביחס ${a}:${b}, ול${x} מגיע החלק הראשון. כמה שקלים מגיעים ל${x}?`,
        `בתערובת מיץ ומים ביחס ${a}:${b} יש ${total} מ״ל. כמה מ״ל מיץ יש בה?`,
        `בחוג יש ${total} ילדים, והיחס בין ילדים שמנגנים בגיטרה לילדים שמנגנים בפסנתר הוא ${a}:${b}. כמה מנגנים בגיטרה?`,
      ]);
      const part = a * k;
      return {
        ctx, core: [a, b, total], prompt, answer: `${part}`, value: String(part),
        why: `ביחס ${a}:${b} יש ${a} + ${b} = ${a + b} חלקים שווים. כל חלק שווה ${total} ÷ ${a + b} = ${k}. החלק הראשון הוא ${a} חלקים: ${a} × ${k} = ${part}.`,
        params: { a, b, total },
      };
    },
  },
];

function dec(n: number) {
  return String(Math.round(n * 1e6) / 1e6);
}
function num3(n: number) {
  return String(Math.round(n * 1000) / 1000);
}
function pad(n: number) {
  return (Math.round(n * 1000) / 1000).toFixed(3);
}

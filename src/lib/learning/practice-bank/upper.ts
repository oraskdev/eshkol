import { frac, gcd, money, num, type Family } from "./core";

const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]] as const;

export const upperFamilies: Family[] = [
  {
    id: "unit-price",
    skill: "מחיר ליחידה והשוואת מחירים",
    lessons: ["unit-price-best-buy"],
    count: 1200,
    make(r) {
      const units = r.pick(["גרם", "מ״ל"] as const);
      let q1 = 0, q2 = 0, p1 = 0, p2 = 0;
      do {
        q1 = r.pick([100, 150, 200, 250, 300, 400, 500, 750, 1000]);
        q2 = r.pick([100, 150, 200, 250, 300, 400, 500, 750, 1000]);
        p1 = r.int(4, 60) + r.pick([0, 0.5, 0.9]);
        p2 = r.int(4, 60) + r.pick([0, 0.5, 0.9]);
      } while (q1 === q2 || Math.abs(p1 / q1 - p2 / q2) < 0.0005);
      const per1 = (p1 / q1) * 100, per2 = (p2 / q2) * 100, best = per1 < per2 ? per1 : per2;
      const product = r.pick(["גבינה", "אורז", "מיץ", "שמפו", "יוגורט", "קפה"] as const);
      const prompt = `${product} נמכר באריזה של ${q1} ${units} ב־${money(p1)} ₪, ובאריזה של ${q2} ${units} ב־${money(p2)} ₪. מה המחיר של 100 ${units} באריזה המשתלמת יותר? עגלו לאגורה.`;
      const b = money(Math.round(best * 100) / 100);
      return {
        ctx: units === "גרם" ? 0 : 1, core: [q1, p1, q2, p2], prompt, answer: `${b} ₪ ל־100 ${units}`, value: b,
        why: `מחיר ל־100 ${units}: באריזה הראשונה ${money(p1)} ÷ ${q1} × 100 ≈ ${money(Math.round(per1 * 100) / 100)} ₪, ובשנייה ${money(p2)} ÷ ${q2} × 100 ≈ ${money(Math.round(per2 * 100) / 100)} ₪. הזול מביניהם הוא ${b} ₪.`,
        params: { q1, p1: money(p1), q2, p2: money(p2) },
      };
    },
  },
  {
    id: "percent-change",
    skill: "אחוזים: הנחה, ייקור ומחיר מקורי",
    lessons: ["reverse-percentage-original-price", "percent-up-then-down", "absolute-relative-change", "percent-error-reference"],
    count: 1500,
    make(r) {
      const kind = r.int(0, 2), price = r.int(2, 80) * 10, pct = r.pick([5, 10, 15, 20, 25, 30, 40, 50]);
      if (kind === 0) {
        const res = (price * (100 - pct)) / 100;
        const item = r.pick(["מעיל", "אופניים", "מקלדת", "נעליים", "שעון", "אוזניות"] as const);
        return { ctx: 0, core: [0, price, pct], prompt: `מחיר ה${item} היה ${price} ₪, ובמבצע יש הנחה של ${pct}%. מה המחיר אחרי ההנחה?`,
          answer: `${money(res)} ₪`, value: money(res),
          why: `${pct}% מ־${price} הם ${price} × ${pct} ÷ 100 = ${money((price * pct) / 100)} ₪. מורידים: ${price} − ${money((price * pct) / 100)} = ${money(res)} ₪.`,
          params: { price, pct, _kind: "discount" } };
      }
      if (kind === 1) {
        const after = (price * (100 - pct)) / 100;
        return { ctx: 1, core: [1, price, pct], prompt: `אחרי הנחה של ${pct}% שילמו ${money(after)} ₪. מה היה המחיר לפני ההנחה?`,
          answer: `${price} ₪`, value: String(price),
          why: `אחרי ההנחה משלמים ${100 - pct}% מהמחיר המקורי. לכן המחיר המקורי הוא ${money(after)} ÷ ${(100 - pct) / 100} = ${price} ₪. בדיקה: ${pct}% מ־${price} הם ${money((price * pct) / 100)}, ו־${price} − ${money((price * pct) / 100)} = ${money(after)}.`,
          params: { after: money(after), pct, _kind: "reverse" } };
      }
      const up = r.pick([10, 20, 25, 50]), mid = (price * (100 + up)) / 100, res = (mid * (100 - up)) / 100;
      return { ctx: 2, core: [2, price, up], prompt: `מחיר של ${price} ₪ עלה ב־${up}%, ואחר כך ירד ב־${up}%. מה המחיר הסופי?`,
        answer: `${money(res)} ₪`, value: money(res),
        why: `אחרי העלייה: ${price} × ${(100 + up) / 100} = ${money(mid)}. הירידה מחושבת מהמחיר החדש: ${money(mid)} × ${(100 - up) / 100} = ${money(res)}. המחיר נמוך מ־${price}, כי ${up}% מהמחיר הגבוה הם יותר מ־${up}% מהמחיר הנמוך.`,
        params: { price, up, _kind: "up-down" } };
    },
  },
  {
    id: "linear-equation-brackets",
    skill: "משוואה עם סוגריים",
    lessons: ["linear-equation-with-brackets"],
    count: 1500,
    make(r) {
      const a = r.int(2, 9), x = r.int(-12, 15), b = r.int(-9, 12), c = r.int(-20, 30);
      if (b === 0) return this.make.call(this, r);
      const rhs = a * (x + b) + c;
      const bs = b > 0 ? `+ ${b}` : `− ${-b}`, cs = c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`;
      const eq = `${a}(x ${bs})${cs} = ${rhs}`;
      const step1 = rhs - c, step2 = step1 / a;
      return {
        ctx: 0, core: [a, b, c, rhs], prompt: `פתרו את המשוואה: ${eq}`, answer: `x = ${x}`, value: String(x),
        why: `${c !== 0 ? `${c < 0 ? `מוסיפים ${-c} לשני האגפים` : `מחסירים ${c} משני האגפים`}: ${a}(x ${bs}) = ${step1}. ` : ""}מחלקים ב־${a}: x ${bs} = ${step2}. לכן x = ${step2} ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${x}. בדיקה: ${a}(${x} ${bs})${cs} = ${rhs}.`,
        params: c === 0 ? { a, b, rhs, _c: 0 } : { a, b, c, rhs },
      };
    },
  },
  {
    id: "pythagoras",
    skill: "משפט פיתגורס",
    lessons: ["pythagoras-diagonal-shortcut", "pythagoras-ladder-wall", "distance-two-points-pythagoras", "pythagorean-converse-right-angle"],
    count: 1500,
    make(r) {
      const [p, q, h] = r.pick(TRIPLES), k = r.int(1, Math.max(1, Math.floor(60 / h)));
      const A = p * k, B = q * k, C = h * k, kind = r.int(0, 3);
      if (kind === 0) {
        return { ctx: 0, core: [0, A, B], prompt: `במשולש ישר־זווית הניצבים הם ${A} ס״מ ו־${B} ס״מ. מה אורך היתר?`,
          answer: `${C} ס״מ`, value: String(C),
          why: `לפי פיתגורס: ${A}² + ${B}² = ${A * A} + ${B * B} = ${C * C}. השורש של ${C * C} הוא ${C}.`, params: { A, B, _find: "hyp" } };
      }
      if (kind === 1) {
        return { ctx: 1, core: [1, C, A], prompt: `סולם באורך ${C} מטרים נשען על קיר, ותחתיתו רחוקה ${A} מטרים מהקיר. לאיזה גובה מגיע הסולם?`,
          answer: `${B} מטרים`, value: String(B),
          why: `הסולם הוא היתר. ${C}² − ${A}² = ${C * C} − ${A * A} = ${B * B}, והשורש הוא ${B}.`, params: { C, A, _find: "leg" } };
      }
      if (kind === 2) {
        const x1 = r.int(-10, 10), y1 = r.int(-10, 10), sx = r.pick([1, -1]), sy = r.pick([1, -1]);
        const x2 = x1 + sx * A, y2 = y1 + sy * B;
        return { ctx: 2, core: [2, x1, y1, x2, y2], prompt: `מה המרחק בין הנקודות (${x1}, ${y1}) ו־(${x2}, ${y2})?`,
          answer: `${C}`, value: String(C),
          why: `הפרש ה־x הוא ${Math.abs(x2 - x1)} והפרש ה־y הוא ${Math.abs(y2 - y1)}. ${A}² + ${B}² = ${C * C}, והשורש הוא ${C}.`, params: { x1, y1, x2, y2 } };
      }
      return { ctx: 3, core: [3, A, B], prompt: `מסך מלבני ברוחב ${B} ס״מ ובגובה ${A} ס״מ. מה אורך האלכסון שלו?`,
        answer: `${C} ס״מ`, value: String(C),
        why: `האלכסון הוא יתר במשולש ישר־זווית: ${B}² + ${A}² = ${B * B} + ${A * A} = ${C * C}, ולכן האלכסון ${C}.`, params: { A, B, _find: "hyp" } };
    },
  },
  {
    id: "polygon-angles",
    skill: "זוויות במצולע",
    lessons: ["polygon-interior-angle-sum", "regular-polygon-exterior-angle-sides", "regular-polygons-tile-360"],
    count: 65,
    cap: 6,
    make(r) {
      const n = r.int(3, 40), kind = r.int(0, 2), sum = (n - 2) * 180;
      if (kind === 0) {
        return { ctx: 0, core: [0, n], prompt: `מה סכום הזוויות הפנימיות במצולע בעל ${n} צלעות?`, answer: `${sum}°`, value: String(sum),
          why: `מאחד הקודקודים אפשר לחלק את המצולע ל־${n} − 2 = ${n - 2} משולשים. בכל משולש 180°, ולכן ${n - 2} × 180 = ${sum}.`, params: { n, _kind: "sum" } };
      }
      const divisors = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40];
      const m = r.pick(divisors), ext = 360 / m, inner = 180 - ext;
      if (kind === 1) {
        return { ctx: 1, core: [1, m], prompt: `מה גודל כל זווית פנימית במצולע משוכלל בעל ${m} צלעות?`, answer: `${num(inner)}°`, value: num(inner),
          why: `סכום הזוויות החיצוניות הוא 360°, ולכן כל זווית חיצונית היא 360 ÷ ${m} = ${num(ext)}. הזווית הפנימית: 180 − ${num(ext)} = ${num(inner)}.`, params: { m, _kind: "interior" } };
      }
      return { ctx: 2, core: [2, m], prompt: `כל זווית חיצונית במצולע משוכלל היא ${num(ext)}°. כמה צלעות יש לו?`, answer: `${m}`, value: String(m),
        why: `הזוויות החיצוניות מסתכמות ב־360°. 360 ÷ ${num(ext)} = ${m}.`, params: { ext: num(ext), _kind: "sides" } };
    },
  },
  {
    id: "mean-target",
    skill: "ממוצע וציון נדרש",
    lessons: ["target-mean-next-score", "weighted-mean-grades", "mean-from-data-tables"],
    count: 1500,
    make(r) {
      const n = r.int(3, 6), scores = Array.from({ length: n }, () => r.int(55, 100));
      const kind = r.int(0, 1), s = scores.reduce((a, b) => a + b, 0);
      if (kind === 0) {
        const mean = s / n;
        return { ctx: 0, core: [0, ...scores], prompt: `הציונים במבחנים היו ${scores.join(", ")}. מה הממוצע? עגלו לעשירית.`,
          answer: num1(mean), value: num1(mean),
          why: `סכום הציונים: ${scores.join(" + ")} = ${s}. מחלקים במספר המבחנים: ${s} ÷ ${n} ≈ ${num1(mean)}.`, params: { scores: scores.join(","), _kind: "mean" } };
      }
      let target = 0, need = 0;
      for (let i = 0; i < 20; i++) { target = r.int(70, 92); need = target * (n + 1) - s; if (need >= 40 && need <= 100) break; }
      if (need < 40 || need > 100) return this.make.call(this, r);
      return { ctx: 1, core: [1, target, ...scores], prompt: `הציונים עד עכשיו הם ${scores.join(", ")}. איזה ציון צריך במבחן הבא כדי שהממוצע של כל ${n + 1} המבחנים יהיה בדיוק ${target}?`,
        answer: `${need}`, value: String(need),
        why: `כדי שהממוצע יהיה ${target} ב־${n + 1} מבחנים, הסכום צריך להיות ${target} × ${n + 1} = ${target * (n + 1)}. עד עכשיו נצברו ${s}, ולכן חסרים ${target * (n + 1)} − ${s} = ${need}.`,
        params: { scores: scores.join(","), target, _kind: "target" } };
    },
  },
  {
    id: "median",
    skill: "חציון",
    lessons: ["median-even-count", "mean-vs-median-skew", "median-from-frequency-table"],
    count: 1200,
    make(r) {
      const n = r.int(5, 10), xs = Array.from({ length: n }, () => r.int(1, 60));
      const sorted = [...xs].sort((a, b) => a - b);
      const med = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
      const what = r.pick(["מספר הספרים שקראו תלמידים בחופשה", "מספר הדקות שנמשכה הנסיעה לבית הספר", "גובה הצמחים בניסוי בס״מ", "מספר הנקודות במשחקים"] as const);
      return {
        ctx: 0, core: xs, prompt: `${what}: ${xs.join(", ")}. מה החציון?`, answer: num(med), value: num(med),
        why: `מסדרים מהקטן לגדול: ${sorted.join(", ")}. יש ${n} ערכים, ${n % 2 ? `ולכן החציון הוא הערך האמצעי, במקום ה־${(n + 1) / 2}: ${num(med)}.` : `ולכן החציון הוא ממוצע שני האמצעיים, ${sorted[n / 2 - 1]} ו־${sorted[n / 2]}: ${num(med)}.`}`,
        params: { xs: xs.join(",") },
      };
    },
  },
  {
    id: "inverse-proportion",
    skill: "יחס הפוך",
    lessons: ["inverse-proportion-pumps-hours"],
    count: 1000,
    make(r) {
      let a = 0, t = 0, b = 0;
      do { a = r.int(2, 12); t = r.int(2, 24); b = r.int(2, 16); } while (a === b || (a * t) % b !== 0);
      const res = (a * t) / b;
      const [prompt, ctx] = r.choose([
        `${a} משאבות מרוקנות בריכה ב־${t} שעות. בכמה שעות ירוקנו אותה ${b} משאבות זהות?`,
        `${a} פועלים מסיימים עבודה ב־${t} ימים. כמה ימים ייקח ל־${b} פועלים לסיים את אותה עבודה באותו קצב?`,
        `מכונית בנסיעה במהירות ${a * 10} קמ״ש מגיעה ליעד ב־${t} שעות. כמה שעות תימשך הנסיעה במהירות ${b * 10} קמ״ש?`,
      ]);
      const unit = ctx === 1 ? "ימים" : "שעות";
      return {
        ctx, core: [a, t, b], prompt, answer: `${res} ${unit}`, value: String(res),
        why: `כמות העבודה קבועה: ${ctx === 2 ? `${a * 10} × ${t} = ${a * 10 * t} ק״מ` : `${a} × ${t} = ${a * t} יחידות עבודה`}. מחלקים ב־${ctx === 2 ? b * 10 : b}: ${res} ${unit}.`,
        params: ctx === 2 ? { v1: a * 10, t, v2: b * 10 } : { a, t, b },
      };
    },
  },
  {
    id: "scientific-notation-product",
    skill: "כפל בכתיב מדעי",
    lessons: ["scientific-notation-multiply", "scientific-notation-powers-ten"],
    count: 1200,
    make(r) {
      const a = r.int(11, 99) / 10, b = r.int(11, 99) / 10, m = r.int(-8, 12), n = r.int(-8, 12);
      let c = Math.round(a * b * 100) / 100, e = m + n;
      if (c >= 10) { c = Math.round(c * 100) / 1000; e += 1; }
      const cs = String(Math.round(c * 1000) / 1000);
      return {
        ctx: 0, core: [a, m, b, n], prompt: `חשבו וכתבו בכתיב מדעי: (${num(a)} × 10^${m}) × (${num(b)} × 10^${n})`,
        answer: `${cs} × 10^${e}`, value: `${cs}×10^${e}`,
        why: `כופלים את המקדמים: ${num(a)} × ${num(b)} = ${num(Math.round(a * b * 100) / 100)}. מחברים מעריכים: ${m} + ${n} = ${m + n}.${a * b >= 10 ? ` המקדם גדול מ־10, ולכן מזיזים את הנקודה מקום אחד ומוסיפים 1 למעריך: ${cs} × 10^${e}.` : ""}`,
        params: { a: num(a), m, b: num(b), n },
      };
    },
  },
  {
    id: "arithmetic-sequence",
    skill: "סדרה חשבונית",
    lessons: ["arithmetic-sequence-nth-term", "arithmetic-series-sum"],
    count: 1500,
    make(r) {
      const a1 = r.int(-20, 40), d = r.pick([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 11]), n = r.int(5, 60), kind = r.int(0, 1);
      const an = a1 + (n - 1) * d;
      const first = [a1, a1 + d, a1 + 2 * d].join(", ");
      if (kind === 0) {
        return { ctx: 0, core: [0, a1, d, n], prompt: `בסדרה החשבונית ${first}, … מהו האיבר ה־${n}?`, answer: String(an), value: String(an),
          why: `ההפרש הקבוע הוא ${d}. a${n} = a1 + (n − 1)d = ${a1} + ${n - 1} × ${d} = ${an}.`, params: { a1, _d: d, n, _kind: "term" } };
      }
      const sum = (n * (a1 + an)) / 2;
      return { ctx: 1, core: [1, a1, d, n], prompt: `מה סכום ${n} האיברים הראשונים בסדרה החשבונית ${first}, …?`, answer: String(sum), value: String(sum),
        why: `האיבר ה־${n} הוא ${a1} + ${n - 1} × ${d} = ${an}. הסכום: n(a1 + an) ÷ 2 = ${n} × (${a1} + ${an}) ÷ 2 = ${sum}.`, params: { a1, _d: d, n, _kind: "sum" } };
    },
  },
  {
    id: "simple-compound-interest",
    skill: "ריבית פשוטה וריבית דריבית",
    lessons: ["simple-vs-compound-interest", "linear-vs-exponential-growth"],
    count: 1000,
    make(r) {
      const P = r.int(1, 50) * 1000, rate = r.pick([2, 3, 4, 5, 6, 8, 10]), y = r.int(2, 5), compound = r.int(0, 1) === 1;
      const total = compound ? P * Math.pow(1 + rate / 100, y) : P * (1 + (rate * y) / 100);
      const t = money(Math.round(total * 100) / 100);
      return {
        ctx: compound ? 1 : 0, core: [P, rate, y, compound ? 1 : 0],
        prompt: `הפקידו ${P} ₪ בריבית ${compound ? "דריבית" : "פשוטה"} של ${rate}% לשנה. כמה כסף יהיה בחשבון אחרי ${y} שנים? עגלו לאגורה.`,
        answer: `${t} ₪`, value: t,
        why: compound
          ? `בכל שנה הסכום מוכפל ב־${num(1 + rate / 100)}. אחרי ${y} שנים: ${P} × ${num(1 + rate / 100)}^${y} ≈ ${t} ₪.`
          : `בכל שנה מתווספים ${rate}% מהסכום ההתחלתי: ${P} × ${rate} ÷ 100 = ${money((P * rate) / 100)} ₪. אחרי ${y} שנים: ${P} + ${y} × ${money((P * rate) / 100)} = ${t} ₪.`,
        params: { P, rate, y, _type: compound ? "compound" : "simple" },
      };
    },
  },
  {
    id: "midpoint-endpoint",
    skill: "אמצע קטע",
    lessons: ["midpoint-formula-missing-endpoint", "ordered-pair-coordinate-order"],
    count: 1200,
    make(r) {
      const x1 = r.int(-15, 15), y1 = r.int(-15, 15), x2 = r.int(-15, 15), y2 = r.int(-15, 15);
      if ((x1 + x2) % 2 || (y1 + y2) % 2 || (x1 === x2 && y1 === y2)) return this.make.call(this, r);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, kind = r.int(0, 1);
      if (kind === 0) {
        return { ctx: 0, core: [0, x1, y1, x2, y2], prompt: `מהי נקודת האמצע של הקטע שקצותיו (${x1}, ${y1}) ו־(${x2}, ${y2})?`,
          answer: `(${mx}, ${my})`, value: `(${mx},${my})`,
          why: `ממוצע שיעורי ה־x: (${x1} + ${x2}) ÷ 2 = ${mx}. ממוצע שיעורי ה־y: (${y1} + ${y2}) ÷ 2 = ${my}.`, params: { x1, y1, x2, y2, _find: "mid" } };
      }
      return { ctx: 1, core: [1, x1, y1, mx, my], prompt: `קצה אחד של קטע הוא (${x1}, ${y1}) ואמצע הקטע הוא (${mx}, ${my}). מהו הקצה השני?`,
        answer: `(${x2}, ${y2})`, value: `(${x2},${y2})`,
        why: `מהקצה לאמצע ה־x משתנה ב־${sg(mx - x1)} וה־y ב־${sg(my - y1)}. ממשיכים באותו שינוי: (${mx} + ${sg(mx - x1)}, ${my} + ${sg(my - y1)}) = (${x2}, ${y2}).`, params: { x1, y1, mx, my, _find: "end" } };
    },
  },
  {
    id: "slope-two-points",
    skill: "שיפוע בין שתי נקודות",
    lessons: ["perpendicular-slopes-negative-reciprocal", "proportional-table-straight-line"],
    count: 1200,
    make(r) {
      const x1 = r.int(-10, 10), y1 = r.int(-10, 10), x2 = r.int(-10, 10), y2 = r.int(-10, 10);
      if (x1 === x2) return this.make.call(this, r);
      const dy = y2 - y1, dx = x2 - x1, perp = r.int(0, 1) === 1 && dy !== 0;
      const sign = (dy < 0) !== (dx < 0) && dy !== 0 ? "-" : "";
      const m = dy === 0 ? "0" : sign + frac(Math.abs(dy), Math.abs(dx)).replace(/\/1$/, "");
      if (!perp) {
        return { ctx: 0, core: [0, x1, y1, x2, y2], prompt: `מה השיפוע של הישר שעובר דרך (${x1}, ${y1}) ו־(${x2}, ${y2})?`, answer: m, value: m,
          why: `שיפוע = שינוי ב־y חלקי שינוי ב־x = (${y2} − ${sg(y1)}) ÷ (${x2} − ${sg(x1)}) = ${dy} ÷ ${sg(dx)} = ${m}.`, params: { x1, y1, x2, y2, _find: "slope" } };
      }
      const pn = -dx, pd = dy, g = gcd(Math.abs(pn), Math.abs(pd));
      const ps = (pn < 0) !== (pd < 0) ? "-" : "";
      const pm = ps + (Math.abs(pd) / g === 1 ? String(Math.abs(pn) / g) : `${Math.abs(pn) / g}/${Math.abs(pd) / g}`);
      return { ctx: 1, core: [1, x1, y1, x2, y2], prompt: `ישר עובר דרך (${x1}, ${y1}) ו־(${x2}, ${y2}). מה השיפוע של ישר המאונך לו?`, answer: pm, value: pm,
        why: `שיפוע הישר הנתון הוא ${dy} ÷ ${sg(dx)} = ${m}. לישר מאונך שיפוע הפוך ונגדי, כך שמכפלת השיפועים היא −1: ${pm}.`, params: { x1, y1, x2, y2, _find: "perp" } };
    },
  },
];

/** Negative numbers in parentheses inside a calculation, e.g. 3 − (−3). */
function sg(n: number) {
  return n < 0 ? `(${n})` : String(n);
}

function num1(n: number) {
  return String(Math.round(n * 10) / 10);
}

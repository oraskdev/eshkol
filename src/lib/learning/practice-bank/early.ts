import { clock, num, twoNames, type Family, type Rng } from "./core";

const FRUIT = ["תפוחים", "אגסים", "שזיפים", "תותים", "אפרסקים", "קלמנטינות"] as const;
const SMALL = ["מדבקות", "גולות", "קלפים", "כפתורים", "חרוזים", "בולים"] as const;

/** Ordered pair a, b with a + b between 11 and 18 (adding across ten). */
function bridgePair(r: Rng) {
  for (;;) {
    const a = r.int(2, 9), b = r.int(2, 9);
    if (a + b > 10) return [a, b];
  }
}

export const earlyFamilies: Family[] = [
  {
    id: "add-across-ten",
    skill: "חיבור דרך עשר",
    lessons: ["make-ten-bridge-addition", "count-on-from-bigger-addend", "number-line-hops-to-twenty"],
    count: 460,
    cap: 5,
    make(r) {
      const [a, b] = bridgePair(r);
      const [x, y] = twoNames(r);
      const fruit = r.pick(FRUIT), small = r.pick(SMALL);
      const [prompt, ctx] = r.choose([
        `בקערה יש ${a} ${fruit}. הוסיפו לקערה עוד ${b} ${fruit}. כמה ${fruit} יש בקערה עכשיו?`,
        `על המדף עמדו ${a} ספרים, והניחו לידם עוד ${b} ספרים. כמה ספרים עומדים על המדף?`,
        `בתחנה חיכו ${a} ילדים, ואחר כך הגיעו עוד ${b} ילדים. כמה ילדים מחכים בתחנה?`,
        `ל${x} יש ${a} ${small} ול${y} יש ${b} ${small}. כמה ${small} יש לשניהם יחד?`,
        `בחצר שיחקו ${a} ילדים בכדור ו־${b} ילדים בחבל. כמה ילדים שיחקו בחצר?`,
      ]);
      const big = Math.max(a, b), small2 = Math.min(a, b), fill = 10 - big, rest = small2 - fill, sum = a + b;
      return {
        ctx, core: [a, b], prompt,
        answer: `${sum}`,
        value: String(sum),
        why: `מתחילים מהמספר הגדול, ${big}. כדי להגיע ל־10 חסרים ${fill}, ולכן לוקחים ${fill} מתוך ${small2}. נשארו ${rest}, ו־10 ועוד ${rest} הם ${sum}.`,
        params: { a, b },
      };
    },
  },
  {
    id: "subtract-across-ten",
    skill: "חיסור דרך עשר",
    lessons: ["subtract-down-through-ten", "take-away-subtraction-story"],
    count: 310,
    cap: 5,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(11, 18); b = r.int(3, 9); } while (a - b >= 10);
      const [x] = twoNames(r);
      const fruit = r.pick(FRUIT);
      const [prompt, ctx] = r.choose([
        `היו ${a} בלונים במסיבה, ו־${b} מהם התפוצצו. כמה בלונים נשארו?`,
        `בצנצנת היו ${a} עוגיות. בהפסקה אכלו ${b} עוגיות. כמה עוגיות נשארו בצנצנת?`,
        `ל${x} היו ${a} ${fruit}, ו־${b} מהם חולקו לחברים. כמה ${fruit} נשארו?`,
        `באוטובוס ישבו ${a} נוסעים. בתחנה ירדו ${b} נוסעים. כמה נוסעים נשארו באוטובוס?`,
        `בספר יש ${a} עמודים, וכבר קראו ${b} מהם. כמה עמודים נשאר לקרוא?`,
      ]);
      const down = a - 10, more = b - down, res = a - b;
      return {
        ctx, core: [a, b], prompt,
        answer: `${res}`,
        value: String(res),
        why: `יורדים קודם עד 10: מ־${a} מורידים ${down} ומגיעים ל־10. מתוך ${b} נשאר להוריד עוד ${more}, ו־10 פחות ${more} הם ${res}.`,
        params: { a, b },
      };
    },
  },
  {
    id: "missing-addend",
    skill: "המספר החסר בחיבור",
    lessons: ["equals-sign-both-sides", "word-problem-unknown-start-bar", "pair-up-how-many-more"],
    count: 900,
    cap: 4,
    make(r) {
      const c = r.int(8, 30), a = r.int(2, c - 2), x = c - a;
      const [n] = twoNames(r);
      const [prompt, ctx] = r.choose([
        `בקופסה יש ${a} עפרונות. כמה עפרונות צריך להוסיף כדי שיהיו בה ${c} עפרונות?`,
        `ל${n} יש ${a} קלפים, והמטרה היא לאסוף ${c}. כמה קלפים חסרים?`,
        `השלימו: ${a} ועוד כמה שווה ${c}?`,
        `בכיתה צריך ${c} כיסאות, וכבר הביאו ${a}. כמה כיסאות עוד צריך להביא?`,
      ]);
      return {
        ctx, core: [a, c], prompt,
        answer: `${x}`,
        value: String(x),
        why: `מחפשים כמה חסר מ־${a} עד ${c}, כלומר ${c} פחות ${a}, שהם ${x}. בדיקה: ${a} ועוד ${x} שווה ${c}.`,
        params: { a, c },
      };
    },
  },
  {
    id: "two-digit-addition",
    skill: "חיבור מספרים דו־ספרתיים",
    lessons: ["mental-add-tens-then-ones", "column-addition-carry-ten", "two-digit-strategies"],
    count: 1200,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(12, 89); b = r.int(12, 89); } while ((a % 10) + (b % 10) < 10);
      const [x, y] = twoNames(r);
      const [prompt, ctx] = r.choose([
        `בספרייה של הכיתה יש ${a} ספרים, והביאו עוד ${b} ספרים. כמה ספרים יש עכשיו?`,
        `ל${x} יש ${a} נקודות במשחק ול${y} יש ${b} נקודות. כמה נקודות יש להם יחד?`,
        `ביום ראשון נמכרו ${a} כרטיסים וביום שני ${b} כרטיסים. כמה כרטיסים נמכרו בשני הימים?`,
        `חשבו: ${a} + ${b}`,
      ]);
      const tens = b - (b % 10), ones = b % 10, mid = a + tens, sum = a + b;
      return {
        ctx, core: [a, b], prompt,
        answer: `${sum}`,
        value: String(sum),
        why: `מוסיפים קודם את העשרות: ${a} ועוד ${tens} הם ${mid}. אחר כך מוסיפים את האחדות: ${mid} ועוד ${ones} הם ${sum}.`,
        params: { a, b },
      };
    },
  },
  {
    id: "three-digit-subtraction",
    skill: "חיסור עם פריטה",
    lessons: ["subtraction-borrow-across-zero", "subtract-nine-take-ten-add-one", "hundreds-regroup-as-tens"],
    count: 1200,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(120, 950); b = r.int(25, a - 10); } while ((a % 10) >= (b % 10));
      const res = a - b;
      const [prompt, ctx] = r.choose([
        `בספר יש ${a} עמודים, וכבר קראו ${b} עמודים. כמה עמודים נשאר לקרוא?`,
        `המסלול ארוך ${a} מטרים, וכבר הלכו ${b} מטרים. כמה מטרים נשארו עד הסוף?`,
        `במחסן היו ${a} מחברות, ו־${b} מהן חולקו לכיתות. כמה מחברות נשארו במחסן?`,
        `חשבו: ${a} − ${b}`,
      ]);
      return {
        ctx, core: [a, b], prompt,
        answer: `${res}`,
        value: String(res),
        why: `סופרים מ־${b} עד ${a}: ההפרש הוא ${res}. בדיקה בחיבור: ${b} ועוד ${res} הם ${a}.`,
        params: { a, b },
      };
    },
  },
  {
    id: "compare-numbers",
    skill: "השוואת מספרים",
    lessons: ["compare-three-digit-hundreds-first", "greater-less-signs-crocodile"],
    count: 800,
    make(r) {
      let a = 0, b = 0;
      do { a = r.int(100, 999); b = r.int(100, 999); } while (a === b || Math.abs(a - b) > 400);
      const sign = a > b ? ">" : "<";
      const [prompt, ctx] = r.choose([
        `איזה סימן מתאים בין המספרים, > או <?  ${a} ◯ ${b}`,
        `בבית ספר אחד לומדים ${a} תלמידים ובבית ספר שני ${b} תלמידים. כתבו ${a} ◯ ${b} עם הסימן המתאים.`,
        `השלימו את הסימן החסר: ${a} ◯ ${b}`,
      ]);
      const ha = Math.floor(a / 100), hb = Math.floor(b / 100);
      const reason = ha !== hb
        ? `משווים קודם את ספרות המאות: ${ha} לעומת ${hb}.`
        : Math.floor(a / 10) % 10 !== Math.floor(b / 10) % 10
          ? `ספרת המאות שווה (${ha}), ולכן משווים את העשרות: ${Math.floor(a / 10) % 10} לעומת ${Math.floor(b / 10) % 10}.`
          : `המאות והעשרות שוות, ולכן משווים את האחדות: ${a % 10} לעומת ${b % 10}.`;
      return {
        ctx, core: [a, b], prompt,
        answer: `${a} ${sign} ${b}`,
        value: sign,
        why: `${reason} לכן ${a} ${sign === ">" ? "גדול" : "קטן"} מ־${b}, והסימן הוא ${sign}.`,
        params: { a, b },
      };
    },
  },
  {
    id: "change-from-bill",
    skill: "עודף בשקלים",
    lessons: ["change-from-twenty-shekels", "change-from-fifty-count-up", "israeli-coins-make-amount"],
    count: 1000,
    make(r) {
      const bill = r.pick([20, 50, 100, 200] as const);
      const p = r.int(Math.ceil(bill * 0.2), bill - 1);
      const item = r.pick(["ספר", "כדור", "משחק קופסה", "קלמר", "כובע", "תיק", "חולצה", "פאזל"] as const);
      const [prompt, ctx] = r.choose([
        `מחיר ה${item} הוא ${p} ₪. שילמו בשטר של ${bill} ₪. כמה עודף יקבלו?`,
        `קנו ${item} ב־${p} ₪ ונתנו לקופאי ${bill} ₪. כמה כסף יחזיר הקופאי?`,
        `בארנק היה שטר של ${bill} ₪, וקנו בו ${item} שעולה ${p} ₪. כמה כסף נשאר?`,
      ]);
      const ch = bill - p, up = Math.ceil(p / 10) * 10;
      const steps = up === p || up === bill ? `מ־${p} עד ${bill} חסרים ${ch} ₪.` : `מ־${p} עד ${up} חסרים ${up - p} ₪, ומ־${up} עד ${bill} עוד ${bill - up} ₪. יחד ${ch} ₪.`;
      return {
        ctx, core: [bill, p], prompt,
        answer: `${ch} ₪`,
        value: String(ch),
        why: `סופרים מהמחיר עד השטר: ${steps}`,
        params: { bill, p },
      };
    },
  },
  {
    id: "elapsed-minutes",
    skill: "חישוב זמן בדקות",
    lessons: ["minutes-to-next-hour", "hourglass-events"],
    count: 1000,
    make(r) {
      const start = r.int(7 * 60, 17 * 60 + 55);
      const d = r.pick([15, 20, 25, 35, 40, 45, 50, 55, 65, 70, 75, 80, 90] as const);
      const kind = r.int(0, 1);
      if (kind === 0) {
        const end = start + d;
        const [prompt, ctx] = r.choose([
          `השיעור התחיל בשעה ${clock(start)} ונמשך ${d} דקות. באיזו שעה הסתיים?`,
          `הסרט התחיל בשעה ${clock(start)} ואורכו ${d} דקות. מתי נגמר הסרט?`,
          `העוגה נכנסה לתנור בשעה ${clock(start)} וצריכה לאפות ${d} דקות. מתי מוציאים אותה?`,
        ]);
        const toHour = 60 - (start % 60), next = start + toHour;
        const why = d <= toHour
          ? `מוסיפים ${d} דקות ל־${clock(start)} ומקבלים ${clock(end)}.`
          : `מ־${clock(start)} עד ${clock(next)} עוברות ${toHour} דקות. נשארו עוד ${d - toHour} דקות, ולכן מגיעים ל־${clock(end)}.`;
        return { ctx, core: [start, d, 0], prompt, answer: clock(end), value: clock(end), why, params: { start: clock(start), d, _end: clock(end) } };
      }
      const mins = start % 60 === 0 ? 15 : start % 60;
      const s = start - (start % 60) + mins, left = 60 - mins, hour = Math.floor(s / 60) + 1;
      const [prompt, ctx] = r.choose([
        `השעון מראה ${clock(s)}. כמה דקות נשארו עד השעה ${hour}:00?`,
        `האימון מתחיל בשעה ${hour}:00, ועכשיו ${clock(s)}. כמה דקות נשארו עד תחילת האימון?`,
      ]);
      return {
        ctx: ctx + 3, core: [s, 1], prompt,
        answer: `${left} דקות`, value: String(left),
        why: `בשעה יש 60 דקות. עברו ${mins} דקות מתחילת השעה, ולכן נשארו 60 פחות ${mins}, כלומר ${left} דקות.`,
        params: { now: clock(s), _left: left, hour: hour + ":00" },
      };
    },
  },
  {
    id: "equal-groups-multiplication",
    skill: "כפל בקבוצות שוות",
    lessons: ["equal-groups-times-story", "groups-and-products", "times-table-break-apart-five", "times-four-double-double", "six-times-even-pattern"],
    count: 320,
    cap: 4,
    make(r) {
      const a = r.int(3, 10), b = r.int(3, 10), p = a * b;
      const [prompt, ctx] = r.choose([
        `בכל קופסה יש ${b} עפרונות. כמה עפרונות יש ב־${a} קופסאות?`,
        `באולם יש ${a} שורות, ובכל שורה ${b} כיסאות. כמה כיסאות יש באולם?`,
        `בכל שקית ${b} סוכריות. קנו ${a} שקיות. כמה סוכריות קנו?`,
        `בכל ספסל יש ${b} מושבים. כמה מושבים יש ב־${a} ספסלים?`,
        `במגש יש ${a} שורות של ${b} עוגיות. כמה עוגיות במגש?`,
      ]);
      const split = b > 5
        ? ` אפשר לפרק: ${a} פעמים 5 הם ${a * 5}, ועוד ${a} פעמים ${b - 5} הם ${a * (b - 5)}. יחד ${p}.`
        : "";
      return {
        ctx, core: [a, b], prompt,
        answer: `${p}`, value: String(p),
        why: `יש ${a} קבוצות של ${b}, ולכן מחשבים ${a} × ${b} = ${p}.${split}`,
        params: { a, b },
      };
    },
  },
  {
    id: "division-with-remainder",
    skill: "חילוק עם שארית",
    lessons: ["remainder-less-than-divisor", "long-division-with-remainder", "fair-division-remainders", "fair-share"],
    count: 1500,
    make(r) {
      let n = 0, d = 0;
      do { d = r.int(3, 9); n = r.int(d * 2 + 1, d * 12 + d - 1); } while (n % d === 0);
      const q = Math.floor(n / d), rem = n % d;
      const [prompt, ctx] = r.choose([
        `מחלקים ${n} מדבקות שווה בשווה בין ${d} ילדים. כמה מדבקות יקבל כל ילד, וכמה יישארו?`,
        `אורזים ${n} ביצים בקרטונים של ${d}. כמה קרטונים מלאים יהיו, וכמה ביצים יישארו בחוץ?`,
        `${n} תלמידים מתחלקים לקבוצות של ${d}. כמה קבוצות מלאות ייצאו, וכמה תלמידים יישארו?`,
        `חשבו את המנה ואת השארית: ${n} ÷ ${d}`,
      ]);
      return {
        ctx, core: [n, d], prompt,
        answer: `${q}, שארית ${rem}`,
        value: `${q} שארית ${rem}`,
        why: `${d} × ${q} = ${d * q}, ו־${d} × ${q + 1} = ${d * (q + 1)} כבר גדול מ־${n}. לכן המנה היא ${q}, והשארית היא ${n} − ${d * q} = ${rem}. השארית קטנה מ־${d}, כמו שצריך.`,
        params: { n, d },
      };
    },
  },
  {
    id: "rectangle-perimeter",
    skill: "היקף מלבן",
    lessons: ["rectangle-perimeter-walk", "grade-three-ribbon-perimeter", "rectangle-fixed-perimeter"],
    count: 1200,
    make(r) {
      const w = r.int(3, 45), h = r.int(2, w), per = 2 * (w + h);
      const [unit, uctx] = r.choose(["ס״מ", "מטרים"] as const);
      const [prompt, ctx] = r.choose([
        `גינה מלבנית באורך ${w} ${unit} וברוחב ${h} ${unit}. כמה ${unit} של גדר צריך כדי להקיף אותה?`,
        `תמונה מלבנית באורך ${w} ${unit} וברוחב ${h} ${unit}. מה אורך המסגרת סביבה?`,
        `מה ההיקף של מלבן שאורכו ${w} ${unit} ורוחבו ${h} ${unit}?`,
      ]);
      return {
        ctx: ctx * 2 + uctx, core: [w, h], prompt,
        answer: `${per} ${unit}`, value: String(per),
        why: `למלבן שתי צלעות של ${w} ושתי צלעות של ${h}. ${w} + ${h} = ${w + h}, ופעמיים זה ${per} ${unit}.`,
        params: { w, h },
      };
    },
  },
  {
    id: "rectangle-missing-side",
    skill: "צלע חסרה לפי ההיקף",
    lessons: ["rectangle-missing-side-perimeter", "grade-three-missing-side"],
    count: 1000,
    make(r) {
      const w = r.int(4, 40), h = r.int(2, 40), per = 2 * (w + h);
      const [prompt, ctx] = r.choose([
        `היקף של מלבן הוא ${per} ס״מ, ואורך צלע אחת ${w} ס״מ. מה אורך הצלע הסמוכה?`,
        `גדר סביב חצר מלבנית ארוכה ${per} מטרים. אורך החצר ${w} מטרים. מה רוחבה?`,
        `לחבל באורך ${per} ס״מ נתנו צורת מלבן שאחת מצלעותיו ${w} ס״מ. מה אורך הצלע השנייה?`,
      ]);
      return {
        ctx, core: [per, w], prompt,
        answer: `${h}`, value: String(h),
        why: `חצי מההיקף הוא אורך ועוד רוחב: ${per} ÷ 2 = ${per / 2}. מורידים את הצלע הידועה: ${per / 2} − ${w} = ${h}.`,
        params: { per, w },
      };
    },
  },
  {
    id: "l-shape-area",
    skill: "שטח מלבן ושטח צורה מורכבת",
    lessons: ["l-shape-area-split", "grade-three-mosaic-area", "picture-frame-area-subtract"],
    count: 1500,
    make(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const w = r.int(3, 25), h = r.int(2, 20), a = w * h;
        const [prompt, ctx] = r.choose([
          `מה שטח של מלבן שאורכו ${w} ס״מ ורוחבו ${h} ס״מ?`,
          `חדר מלבני באורך ${w} מטרים וברוחב ${h} מטרים. כמה מטרים רבועים של שטיח צריך לכיסוי כל הרצפה?`,
          `מרצפים משטח של ${w} על ${h} באריחים של סנטימטר רבוע אחד. כמה אריחים צריך?`,
        ]);
        return {
          ctx, core: [0, w, h], prompt, answer: `${a}`, value: String(a),
          why: `שטח מלבן הוא אורך כפול רוחב: ${w} × ${h} = ${a}.`,
          params: { w, h, _kind: "rect" },
        };
      }
      const W = r.int(6, 20), H = r.int(5, 18), cw = r.int(2, W - 2), ch = r.int(2, H - 2), a = W * H - cw * ch;
      const [prompt, ctx] = r.choose([
        `ממלבן של ${W} על ${H} ס״מ גזרו בפינה מלבן קטן של ${cw} על ${ch} ס״מ. מה שטח הצורה שנשארה?`,
        `לגינה מלבנית של ${W} על ${H} מטרים יש בפינה מחסן של ${cw} על ${ch} מטרים. מה שטח הגינה בלי המחסן?`,
      ]);
      return {
        ctx: ctx + 3, core: [W, H, cw, ch], prompt, answer: `${a}`, value: String(a),
        why: `שטח המלבן השלם: ${W} × ${H} = ${W * H}. שטח החלק שהוסר: ${cw} × ${ch} = ${cw * ch}. ההפרש: ${W * H} − ${cw * ch} = ${a}.`,
        params: { W, H, cw, ch, _kind: "cut" },
      };
    },
  },
  {
    id: "rounding",
    skill: "עיגול מספרים",
    lessons: ["rounding-estimate-sum", "estimate-product-by-rounding", "round-up-enough-money"],
    count: 1000,
    make(r) {
      const to = r.pick([10, 100, 1000] as const);
      let n = 0;
      do n = to === 10 ? r.int(11, 999) : to === 100 ? r.int(101, 9999) : r.int(1001, 99999);
      while (n % to === 0);
      const res = Math.round(n / to) * to;
      const word = to === 10 ? "לעשרת הקרובה" : to === 100 ? "למאה הקרובה" : "לאלף הקרוב";
      const [prompt, ctx] = r.choose([
        `עגלו את ${n} ${word}.`,
        `בטיול השתתפו ${n} איש. בעיתון כתבו את המספר מעוגל ${word}. איזה מספר כתבו?`,
        `במפעל יצרו השנה ${n} כדורים. כמה כדורים זה בערך, בעיגול ${word}?`,
      ]);
      const low = Math.floor(n / to) * to, high = low + to, digit = Math.floor((n % to) / (to / 10));
      return {
        ctx, core: [n, to], prompt, answer: `${res}`, value: String(res),
        why: `${n} נמצא בין ${low} ל־${high}. הספרה הקובעת היא ${digit}: ${digit >= 5 ? "5 או יותר, ולכן מעגלים למעלה" : "פחות מ־5, ולכן מעגלים למטה"} ומקבלים ${res}.`,
        params: { n, _to: to },
      };
    },
  },
  {
    id: "kilograms-grams",
    skill: "קילוגרמים וגרמים",
    lessons: ["kilo-and-grams-add", "grade-three-balance-a-parcel"],
    count: 1000,
    make(r) {
      const kg = r.int(1, 6), g1 = r.int(1, 19) * 50, g2 = r.int(1, 19) * 50, total = kg * 1000 + g1 + g2;
      const [prompt, ctx] = r.choose([
        `בחבילה יש ${kg} ק״ג ו־${g1} גרם של קמח, והוסיפו עוד ${g2} גרם. כמה גרם קמח יש עכשיו?`,
        `ארגז שוקל ${kg} ק״ג ו־${g1} גרם. שמו בתוכו ספר ששוקל ${g2} גרם. כמה גרם שוקל הארגז עכשיו?`,
        `בסל ירקות שוקלים ${kg} ק״ג ו־${g1} גרם ועוד שקית של ${g2} גרם. מה המשקל הכולל בגרמים?`,
      ]);
      return {
        ctx, core: [kg, g1, g2], prompt,
        answer: `${total} גרם${total >= 1000 ? ` (${Math.floor(total / 1000)} ק״ג ו־${total % 1000} גרם)` : ""}`,
        value: String(total),
        why: `בקילוגרם אחד יש 1000 גרם, ולכן ${kg} ק״ג הם ${kg * 1000} גרם. מחברים: ${kg * 1000} + ${g1} + ${g2} = ${total} גרם.`,
        params: { kg, g1, g2 },
      };
    },
  },
  {
    id: "times-tens-hundreds",
    skill: "כפל בעשרות ובמאות",
    lessons: ["times-tens-and-hundreds", "double-one-halve-other"],
    count: 520,
    make(r) {
      const a = r.int(2, 12), b = r.int(2, 9), z = r.pick([10, 100] as const), p = a * b * z;
      const [prompt, ctx] = r.choose([
        `חשבו: ${a} × ${b * z}`,
        `בכל ארגז ${b * z} דפים. כמה דפים יש ב־${a} ארגזים?`,
        `כרטיס להופעה עולה ${b * z} ₪. כמה עולים ${a} כרטיסים?`,
      ]);
      return {
        ctx, core: [a, b, z], prompt, answer: `${p}`, value: String(p),
        why: `${b * z} הם ${b} × ${z}. מחשבים קודם ${a} × ${b} = ${a * b}, ואז כופלים ב־${z}: ${num(p)}.`,
        params: { a, m: b * z },
      };
    },
  },
];

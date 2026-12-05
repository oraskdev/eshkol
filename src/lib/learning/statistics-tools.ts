import type { Tool } from "./tool-catalog";

const percent = (part: number, total: number) =>
  (100 * part / total).toLocaleString("he-IL", { maximumFractionDigits: 3 }) + "%";

function checkCounts(...values: number[]) {
  if (values.some(n => !Number.isSafeInteger(n) || n < 0))
    throw Error("הכניסו מספר שלם ואי־שלילי לכל ספירה.");
}

export const statisticsTools: Tool[] = [
  {
    slug: "absolute-median-spread", title: "מחשבון חציון הסטיות המוחלטות",
    group: "סטטיסטיקה", description: "בדקו כמה רחוקה תצפית טיפוסית מן החציון בחמישה ערכים. החליפו את המדידה הקיצונית ובדקו מה השתנה בפיזור.",
    rule: "ממיינים את חמש המדידות ובוחרים את האמצעית. מחשבים מרחק מוחלט של כל מדידה מן החציון ואז מוצאים את חציון המרחקים. התוצאה כאן ביחידות המדידה המקוריות, במקדם קנה מידה 1.",
    lesson: ["median-absolute-deviation", "מדוע צריך למצוא חציון פעמיים?"],
    fields: [["מדידה ראשונה","3"],["מדידה שנייה","4"],["מדידה שלישית","4"],["מדידה רביעית","5"],["מדידה חמישית","19"]],
    calculate(values) {
      const middle = [...values].sort((a,b) => a-b)[2];
      const distances = values.map(v => Math.abs(v-middle)).sort((a,b) => a-b);
      const show = (n:number) => n.toLocaleString("he-IL", { maximumSignificantDigits: 10 });
      return "חציון המדידות " + show(middle) + ". המרחקים בסדר עולה: " + distances.map(show).join(", ") +
        ". חציון הסטיות המוחלטות הוא " + show(distances[2]) + ".";
    },
  },
  {
    slug: "combined-group-rate", title: "מחשבון שיעור משותף לשתי קבוצות",
    group: "סטטיסטיקה", description: "חשבו אחוז כולל כאשר גדלי הקבוצות שונים. השוו בין השיעורים בכל קבוצה לשיעור המתקבל מאיחוד הספירות.",
    rule: "משתמשים בשתי קבוצות זרות המודדות אותה תכונה. מחברים את מספר המקרים בשתי הקבוצות ומחלקים במספר המשתתפים הכולל.",
    lesson: ["sample-bias", "מה אפשר להסיק מן האנשים שהשתתפו?"],
    fields: [["מקרים בקבוצה א׳","8"],["גודל קבוצה א׳","10"],["מקרים בקבוצה ב׳","12"],["גודל קבוצה ב׳","30"]],
    calculate([hitsA,sizeA,hitsB,sizeB]) {
      checkCounts(hitsA,sizeA,hitsB,sizeB);
      if (!sizeA || !sizeB || hitsA>sizeA || hitsB>sizeB)
        throw Error("בכל קבוצה דרוש משתתף אחד לפחות. מספר המקרים יכול להגיע עד גודל הקבוצה.");
      return "בקבוצה א׳ " + percent(hitsA,sizeA) + ", בקבוצה ב׳ " + percent(hitsB,sizeB) +
        ". יחד יש " + (hitsA+hitsB) + " מקרים מתוך " + (sizeA+sizeB) + ", שהם " + percent(hitsA+hitsB,sizeA+sizeB) + ".";
    },
  },
  {
    slug: "survey-overlap", title: "כמה משתתפים בחרו לפחות אחת משתי אפשרויות?",
    group: "הסתברות", description: "הזינו תוצאות מסקר עם בחירה מרובה וגלו כמה אנשים בחרו באחת האפשרויות, בשתיהן או באף אחת.",
    rule: "מחברים את ספירות א׳ וב׳ ומחסרים פעם אחת את מספר הבוחרים בשתיהן. מחסרים את האיחוד מגודל המדגם כדי למצוא כמה נשארו מחוץ לשתי הקבוצות.",
    fields: [["מספר המשיבים","30"],["בחרו באפשרות א׳","18"],["בחרו באפשרות ב׳","11"],["בחרו בשתיהן","6"]],
    calculate([total,a,b,both]) {
      checkCounts(total,a,b,both);
      const union=a+b-both;
      if (!total || both>Math.min(a,b) || union>total)
        throw Error("בדקו את הספירות. החיתוך צריך להיכלל בשתי הקבוצות, והאיחוד צריך להיכלל במדגם חיובי.");
      return "רק א׳: " + (a-both) + ", רק ב׳: " + (b-both) + ", שתיהן: " + both +
        ". לפחות אחת: " + union + " (" + percent(union,total) + "). אף אחת: " + (total-union) + ".";
    },
  },
  {
    slug: "two-draws-without-replacement", title: "הסיכוי להוציא לפחות כרטיס מסומן אחד בשתי הגרלות",
    group: "הסתברות", description: "גלו כיצד הסיכוי משתנה כשהכרטיס הראשון נשאר בחוץ. המחשבון מפרט שתי דרכים לקבל כרטיס מסומן.",
    rule: "כל כרטיס נבחר בסיכוי שווה. מחברים את הסיכוי שהראשון מסומן ואת הסיכוי שהראשון רגיל והשני מסומן. בהגרלה השנייה נשאר כרטיס אחד פחות בסל.",
    lesson: ["weighted-picks", "כיצד סופרים את הכרטיסים שמאחורי כל תוצאה?"],
    fields: [["מספר הכרטיסים בסל","6"],["מתוכם מסומנים","2"]],
    calculate([size,marked]) {
      checkCounts(size,marked);
      if (size<2 || marked>size) throw Error("דרושים לפחות שני כרטיסים, ומספר המסומנים יכול להגיע עד מספר הכרטיסים.");
      const first=marked/size;
      const second=(size-marked)/size * (marked/(size-1));
      return "מסומן כבר בהגרלה הראשונה: " + percent(first,1) + ". רגיל ואחריו מסומן: " +
        percent(second,1) + ". הסיכוי הכולל: " + percent(first+second,1) + ".";
    },
  },
];

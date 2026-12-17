import mosaics from "./mosaic-practice.json";
import slopes from "./slope-practice.json";
import systems from "./systems-practice.json";
import chance from "./chance-practice.json";
import middle from "./middle-practice.json";
import primary from "./primary-practice.json";
import geometry from "./geometry-practice.json";
import prices from "./price-practice.json";
import money from "./money-practice.json";
import imaging from "./imaging-practice.json";
import frequency from "./frequency-practice.json";
import spread from "./spread-practice.json";
import sampling from "./sample-practice.json";
import percentages from "./percent-lab-practice.json";
import tables from "./two-way-practice.json";
import unions from "./union-practice.json";
import sorting from "./sorting-practice.json";
import search from "./search-practice.json";
import binary from "./binary-practice.json";
import groups from "./group-statistics-practice.json";
import ratios from "./ratio-practice.json";
import primes from "./prime-practice.json";
import division from "./division-practice.json";
import place from "./place-practice.json";
import decimals from "./decimal-practice.json";
import fractions from "./fraction-practice.json";
import graphs from "./grade-three-graph-practice.json";
import perimeter from "./grade-three-perimeter-practice.json";
import area from "./grade-three-area-practice.json";
import gradeThree from "./grade-three-measurement-practice.json";
import displacement from "./displacement-practice.json";
import scales from "./scale-practice.json";
import time from "./time-practice.json";

const lessons = { ...mosaics, ...slopes, ...systems, ...chance, ...middle, ...primary, ...geometry, ...prices, ...money, ...imaging, ...frequency, ...spread, ...sampling, ...percentages, ...tables, ...unions, ...sorting, ...search, ...binary, ...groups, ...ratios, ...primes, ...division, ...place, ...decimals, ...fractions, ...displacement, ...scales, ...time, ...gradeThree, ...area, ...perimeter, ...graphs };

export function measurementPractice(slug: string) {
  return Object.hasOwn(lessons, slug) ? lessons[slug as keyof typeof lessons] : [];
}

export function practiceCounts(slug: string) {
  const tasks = measurementPractice(slug);
  return {
    practiceCount: tasks.length,
    hintCount: tasks.filter(task => "hint" in task && !!task.hint).length,
  };
}

// Only these two fields may cross the server/client boundary. Keep the worked
// solutions in the protected print path, even for tasks that have no hint.
export type PracticePrompt = { prompt: string; hint?: string };
export function practicePrompts(slug: string): PracticePrompt[] {
  return measurementPractice(slug).map(task =>
    "hint" in task && typeof task.hint === "string"
      ? { prompt: task.prompt, hint: task.hint }
      : { prompt: task.prompt }
  );
}

const middleTopics = {
  "pythagorean-converse-right-angle": "בדיקת זווית ישרה",
  "pythagoras-diagonal-shortcut": "קיצורי דרך באלכסון",
  "parallel-line-similar-triangles": "ישרים מקבילים ודמיון משולשים",
  "degrees-minutes-seconds-map": "מעלות, דקות ושניות זווית",
  "two-coins-sample-space": "מרחב המדגם של שני מטבעות",
  "two-dice-sum-table": "סכום של שתי קוביות",
  "two-dice-difference-table": "הפרש בין תוצאות של קוביות",
  "rel-freq-estimate": "שכיחות יחסית ואומדן",
  "cube-edge-doubling": "נפח ושטח פנים של קובייה",
  "cylinder-label-lateral-area": "תווית ומעטפת של גליל",
  "ring-area-annulus": "שטח טבעת וגבולותיה",
  "distance-two-points-pythagoras": "מרחק בין נקודות",
  "negative-base-square-order": "סימנים וסוגריים בחזקות",
  "scientific-notation-powers-ten": "קריאת כתיב מדעי",
  "scientific-notation-multiply": "כפל בכתיב מדעי",
  "ean-thirteen-check-digit": "ספרת ביקורת בברקוד",
  "order-of-discounts": "סדר ההנחות",
  "rhythm-phase": "מחזורים ומקצבים",
  "circle-area-radius": "שטח העיגול וחלקיו",
  "gamblers-fallacy-coin-streak": "רצפים והסתברות בהטלת מטבע",
  "cooling-intervals": "קצב קירור ממוצע",
  "polygon-interior-angle-sum": "זוויות במצולעים",
  "linear-equation-with-brackets": "משוואות וסוגריים",
  "inverse-proportion-pumps-hours": "יחס הפוך וזמן עבודה",
  "coordinate-reflection": "שיקוף ברשת",
  "percent-up-then-down": "שינויי אחוזים ברצף",
  "pythagoras-ladder-wall": "משפט פיתגורס",
  "similar-triangles-shadow-height": "דמיון משולשים ואורכי צל",
} satisfies Record<keyof typeof middle, string>;

export function isMiddlePractice(slug: string): slug is keyof typeof middle {
  return Object.hasOwn(middleTopics, slug);
}

const primaryTopics = {
  "three-digit-place-value-zero": "מקומו של האפס במספר",
  "column-addition-carry-ten": "חיבור עם המרה",
  "subtraction-borrow-across-zero": "חיסור עם פריטה דרך אפס",
  "half-quarter-equal-pieces": "חצי ורבע בחלקים שווים",
  "unit-fractions-bigger-denominator": "השוואת שברי יחידה",
  "fair-share": "חלוקה שווה ושארית",
  "equal-groups-times-story": "כפל בקבוצות שוות",
  "division-question-units": "חילוק ויחידת התשובה",
  "change-from-twenty-shekels": "עודף מעשרים שקלים",
  "change-from-fifty-count-up": "עודף מחמישים שקלים",
  "elapsed-minutes-within-hour": "כמה דקות עברו",
  "minutes-to-next-hour": "הזמן עד השעה הבאה",
  "even-odd-pairs": "מספרים זוגיים ואי־זוגיים",
  "odd-plus-odd-makes-even": "זוגות בחיבור מספרים",
  "near-doubles-add-one": "חיבור מספרים סמוכים",
  "equals-sign-both-sides": "השלמת מספר חסר בשוויון",
  "number-line-hops-to-twenty": "קפיצות על ציר המספרים",
  "skip-count-by-fives-ones-digit": "ספירה בחמישיות",
  "make-ten-bridge-addition": "חיבור דרך עשר",
  "subtract-down-through-ten": "חיסור דרך עשר",
  "count-on-from-bigger-addend": "ספירה מהמספר הגדול",
  "greater-less-signs-crocodile": "השוואת מספרים",
  "take-away-subtraction-story": "סיפורי חיסור",
  "israeli-coins-make-amount": "תשלום ועודף במטבעות",
  "halve-tens-and-ones-separately": "חצי של מספר דו־ספרתי",
  "hundreds-regroup-as-tens": "מאות ועשרות",
  "double-one-halve-other": "הכפלה וחצייה",
  "same-numerator-compare": "השוואת שברים ושלמים",
  "grade-one-shapes-on-the-paper-table": "צורות וקיפולי נייר",
  "grade-two-rectangle-rows-and-shares": "שורות וחלקים שווים",
  "ratio-and-reference-whole": "יחס ואחוזים",
  "first-number-notebook": "חיבור וחיסור עד 20",
  "two-digit-strategies": "חישובים עד 100",
  "groups-and-products": "קבוצות שוות ושארית",
  "fraction-units-and-wholes": "חלקים ושלמים",
} satisfies Record<keyof typeof primary, string>;

export function practiceHeadings(slug: string, graph: boolean) {
  if (Object.hasOwn(mosaics, slug)) return { questions: "תרגול שטחים על רשת", solutions: "פתרונות לתרגול שטחים על רשת" };
  if (Object.hasOwn(slopes, slug)) return { questions: "תרגול בשיפועים", solutions: "פתרונות לתרגול בשיפועים" };
  if (Object.hasOwn(systems, slug)) return { questions: "תרגול במערכות משוואות", solutions: "פתרונות לתרגול במערכות משוואות" };
  if (Object.hasOwn(chance, slug)) return { questions: "תרגול בהסתברות", solutions: "פתרונות לתרגול בהסתברות" };
  if (isMiddlePractice(slug)) {
    return { questions: "תרגול · " + middleTopics[slug], solutions: "פתרונות · " + middleTopics[slug] };
  }
  if (Object.hasOwn(primary, slug)) {
    const topic = primaryTopics[slug as keyof typeof primaryTopics];
    return { questions: "תרגול · " + topic, solutions: "פתרונות · " + topic };
  }
  if (Object.hasOwn(geometry, slug)) return { questions: "תרגול בשטח ובהיקף של מלבנים", solutions: "פתרונות לתרגילי שטח והיקף" };
  if (Object.hasOwn(prices, slug)) return { questions: "תרגול בהשוואת מחירים ובהנחות", solutions: "פתרונות להשוואת מחירים ולהנחות" };
  if (Object.hasOwn(money, slug)) return { questions: "תרגול בחיסכון ובתכנון הוצאות", solutions: "פתרונות לתרגול בחיסכון ובתכנון הוצאות" };
  if (Object.hasOwn(imaging, slug)) return { questions: "תרגול בגודל תמונה ובנפח קובץ", solutions: "פתרונות לתרגול בגודל תמונה ובנפח קובץ" };
  if (slug === "simple-random-sample-lottery") return { questions: "תרגול בהגרלה ובדגימה", solutions: "פתרונות לתרגול בהגרלה ובדגימה" };
  if (Object.hasOwn(frequency, slug)) return { questions: "תרגול בטבלאות שכיחויות", solutions: "פתרונות לתרגול בטבלאות שכיחויות" };
  if (Object.hasOwn(spread, slug)) return { questions: "תרגול במרכז ובפיזור", solutions: "פתרונות לתרגול במרכז ובפיזור" };
  if (Object.hasOwn(sampling, slug)) return { questions: "תרגול בדגימה ובאומדנים", solutions: "פתרונות לתרגול בדגימה ובאומדנים" };
  if (Object.hasOwn(percentages, slug)) return { questions: "תרגול בחישובי אחוזים", solutions: "פתרונות לתרגול בחישובי אחוזים" };
  if (Object.hasOwn(tables, slug)) return { questions: "תרגול בטבלאות שכיחות", solutions: "פתרונות לתרגול בטבלאות שכיחות" };
  if (Object.hasOwn(unions, slug)) return { questions: "תרגול באיחוד וחיתוך", solutions: "פתרונות לתרגול באיחוד וחיתוך" };
  if (Object.hasOwn(search, slug)) return { questions: "תרגול בחיפוש ברשימות", solutions: "פתרונות לתרגול בחיפוש ברשימות" };
  if (Object.hasOwn(sorting, slug)) return { questions: "תרגול באלגוריתמים למיון", solutions: "פתרונות לתרגול באלגוריתמים למיון" };
  if (Object.hasOwn(binary, slug)) return { questions: "תרגול במספרים בינאריים", solutions: "פתרונות לתרגול במספרים בינאריים" };
  if (Object.hasOwn(groups, slug)) return { questions: "תרגול בממוצעים ובשכיחויות", solutions: "פתרונות לתרגול בממוצעים ובשכיחויות" };
  if (Object.hasOwn(ratios, slug)) return { questions: "תרגול ביחס ובקנה מידה", solutions: "פתרונות לתרגול ביחס ובקנה מידה" };
  if (Object.hasOwn(primes, slug)) return { questions: "תרגול בגורמים ובמספרים ראשוניים", solutions: "פתרונות לתרגול בגורמים ובמספרים ראשוניים" };
  if (Object.hasOwn(division, slug)) return { questions: "תרגול בחילוק עם שארית", solutions: "פתרונות לתרגול בחילוק עם שארית" };
  if (Object.hasOwn(place, slug)) {
    return { questions: slug === "rounding-estimate-sum" ? "תרגול בערך המקום ובעיגול" : "תרגול בערך המקום ובכפל לכיתות ה׳–ו׳", solutions: "פתרונות לתרגול בערך המקום" };
  }
  if (Object.hasOwn(decimals, slug)) {
    return { questions: "תרגול במספרים עשרוניים", solutions: "פתרונות לתרגול במספרים עשרוניים" };
  }
  if (slug === "add-fractions-unlike-denominators") {
    return { questions: "תרגול בשברים לכיתות ה׳–ו׳", solutions: "פתרונות לתרגול בשברים" };
  }
  if (Object.hasOwn(fractions, slug)) {
    return { questions: "תרגול בשברים", solutions: "פתרונות לתרגול בשברים" };
  }
  return graph
    ? { questions: "תרגול בקריאת תרשימים", solutions: "פתרונות לתרגול בתרשימים" }
    : { questions: "תרגול במדידה", solutions: "פתרונות לתרגול במדידה" };
}

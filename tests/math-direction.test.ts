import { expect, it } from "vitest";
import bidiFactory from "bidi-js";
import { isolateMath } from "../src/lib/learning/math-direction";

const bidi = bidiFactory();
/** The characters of a right-to-left line in the order a reader sees them, left to right. */
function seen(text: string) {
  const levels = bidi.getEmbeddingLevels(text, "rtl");
  return bidi
    .getReorderedIndices(text, levels)
    .map((i) => (levels.levels[i] % 2 && bidi.getMirroredCharacter(text[i])) || text[i])
    .join("")
    .replace(/[\u2066\u2069]/g, "");
}

it.each([
  ["השכיחות היא 4 * 3 = 12.", "4 * 3 = 12"],
  // Partial isolates saved with older lessons are replaced, not nested.
  ["השכיחות היא 4 * \u20663 = 12\u2069.", "4 * 3 = 12"],
  ["העלות היא \u206612 + 2\u2069 * \u20666 = 24\u2069 ש״ח", "12 + 2 * 6 = 24"],
  ["נחשב 54 - 9 ונבדוק", "54 - 9"],
  ["נחשב 9 − 2 = 7 בלב", "9 − 2 = 7"],
  ["הנקודות (1, 2) ו־(3, 6) על הישר", "(1, 2)"],
  ["הנקודות (1, 2) ו־(−3, 6) על הישר", "(−3, 6)"],
  ["הטמפרטורה היא -4 מעלות", "-4"],
  ["נקבל 500 − 1,000 = −500 שקלים", "500 − 1,000 = −500"],
  ["בודקים אם 5 > 3 נכון", "5 > 3"],
  ["פותרים 3x + 2 = 8 בשני צעדים", "3x + 2 = 8"],
  ["השיפוע m = (y2 - y1) / (x2 - x1) קבוע", "m = (y2 - y1) / (x2 - x1)"],
  ["מחשבים 2(x + 3) = 10 יחד", "2(x + 3) = 10"],
  ["הסיכוי המשלים הוא (1−p) בדיוק", "(1−p)"],
  ["חיבור 1/a + 1/b במכנה משותף", "1/a + 1/b"],
  ["המהירות 3 · 10⁸ = 300,000,000 מטר בשנייה", "3 · 10⁸ = 300,000,000"],
  ["כמה הם 5 + 3 = ?", "5 + 3 = ?"],
  ["השלימו 7 + ___ = 10 במחברת", "7 + ___ = 10"],
  ["המחיר 20 ₪ + 5 ₪ = 25 ₪ בקופה", "20 ₪ + 5 ₪ = 25 ₪"],
  ["הסדרה 3 → 5 → 7 גדלה", "3 → 5 → 7"],
  ["(בודקים: 3 + 4 = 7)", "3 + 4 = 7"],
  ["ולפי 30% + 20% = 50% מהכיתה", "30% + 20% = 50%"],
  ["החישוب نحسب 9 − 2 = 7 معًا", "9 − 2 = 7"],
  ["פתרו את המשוואה |x − 1| = 5 במחברת", "|x − 1| = 5"],
  ["הגרף של y = |x − 2| + 3 נראה כמו האות V", "y = |x − 2| + 3"],
  ["האמצע הוא ((1 + 5) : 2, (7 + 1) : 2) במישור", "((1 + 5) : 2, (7 + 1) : 2)"],
  ["הסיבוב מעביר (x, y) → (−y, x) סביב הראשית", "(x, y) → (−y, x)"],
  ["סדרו את −3, 2, −5, −1 מהקטן לגדול", "−3, 2, −5, −1"],
  ["הפונקציה f(x) = ln(x - 3) מוגדרת מימין ל־3", "f(x) = ln(x - 3)"],
  ["הנגזרת f′(x) = 1/(2√(x - 2)) - 1/(x - 5)² מוגדרת שם", "f′(x) = 1/(2√(x - 2)) - 1/(x - 5)²"],
  ["כתבו =B2+$E$1 בתא", "=B2+$E$1"],
  ["הנגזרת החלקית ∂f/∂x = 6xy לפי x", "∂f/∂x = 6xy"],
  ["שואלים ״Where is the cat?״ ועונים", "Where is the cat?"],
  ["השלימו: She ___ to school. כתבו פועל", "She ___ to school."],
  ["קראו: Would you like some? וענו", "Would you like some?"],
  ["השלימו ״___ is your name?״ במחברת", "___ is your name?"],
  ["המשפט \"I have 3 cats.\" נכון", "I have 3 cats."],
  ["בכתיב בינרי 101 | 010 = 111 דולקות", "101 | 010 = 111"],
  ["בכתיב בינרי 110 & 100 = 100 דולקת אחת", "110 & 100 = 100"],
  ["עונים עם 's: It is Maya's", "'s"],
  ["הקצוות A(1, 7) ו־B(5, 1) נתונים", "A(1, 7)"],
  ["נחשב x.strip(' _') ונקבל תשובה", "x.strip(' _')"],
  ["נחשב len(x.split(',')) ונקבל 3", "len(x.split(','))"],
  ["נחשב x[:3] ונקבל תשובה", "x[:3]"],
])("reads left to right inside Hebrew: %s", (text, equation) => {
  expect(seen(isolateMath(text)).replace(/\u00a0/g, " ")).toContain(equation);
});

it("does not change the words of the text, and running it twice changes nothing", () => {
  const text = "השיפוע הוא (6 - 2) / (3 - 1) = 2, והנקודה (1, 2) על הישר. גם 4 * 3 = 12.";
  const once = isolateMath(text);
  expect(once.replace(/[\u2066\u2069]/g, "").replace(/\u00a0/g, " ")).toBe(text);
  expect(isolateMath(once)).toBe(once);
});

it.each([
  "כיתות 3–5 לומדות יחד",
  "בין 8:00 - 10:00 בבוקר",
  "החופשה 13.9.26 - 15.9.26",
  "שנת הלימודים 2026 - 2027",
  "לוח 13301 · 8/6 לתיכון",
  "אירוע ב-5 בחודש, ה-6 בשנה",
  "8/12  /  6/12  /  9/12",
  "1, 2/3, 4",
  "קנו 3 תפוחים, 4 אגסים",
])("leaves ranges, dates and ordinary prose alone: %s", (text) => {
  expect(isolateMath(text)).toBe(text);
});

it("keeps unmatched brackets of the sentence outside the equation", () => {
  expect(isolateMath("(למשל 3 + 4 = 7)")).toBe("(למשל \u20663\u00a0+\u00a04\u00a0=\u00a07\u2069)");
});

it("keeps a short equation on one line and lets a long one wrap", () => {
  expect(isolateMath("שכיחות 10 × 0.8 = 8 תלמידים")).toBe("שכיחות \u206610\u00a0×\u00a00.8\u00a0=\u00a08\u2069 תלמידים");
  expect(isolateMath("סכום 100 + 200 + 300 + 400 = 1000 יחד")).not.toContain("\u00a0");
});

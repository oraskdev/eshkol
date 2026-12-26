import type { Grade, Subject } from "./options";

/** Lesson subject → the tutor subjects that fit it, most specific first. A subject that fits none gets no box. */
const RULES: [RegExp, Subject[]][] = [
  [/פסיכומטרי/, ["psychometric"]],
  [/מתמטי|^חשבון|גאומטרי|אלגברה|סטטיסטיק|חדו״א|חישוב ציונים|^מדידה|חשיבה כמותית/, ["math"]],
  [/פיזיקה/, ["physics"]],
  [/כימיה/, ["chemistry"]],
  [/ביולוגיה/, ["biology"]],
  [/אנגלית/, ["english"]],
  [/ערבית/, ["arabic"]],
  [/מדעי המחשב|חשיבה חישובית|חשיבה אלגוריתמית|יסודות המחשב|בינארי/, ["computers"]],
  [/היסטוריה|אזרחות/, ["history"]],
  [/ספרות|תנ״ך/, ["literature"]],
  [/מוזיקה|מוסיקה/, ["music"]],
  [/עברית/, ["hebrew", "reading"]],
  [/אקדמית|מחקר/, []],
  [/לקריאה|וקריאה|לצליל|^שפה/, ["reading"]],
  [/^מדע(?:ים|י|)(?!\p{L})|אסטרונומיה/u, ["science"]],
];
const LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"];

/** "ג׳–ה׳" → 3, 4, 5; "גן 5–6" → the year before first grade; "אקדמיה" → adults. Unknown bands give nothing. */
export function bandGrades(band: string): Grade[] {
  if (band === "אקדמיה") return ["adult"];
  if (band === "גן") return ["kg", "k"];
  if (band.startsWith("גן ")) return band === "גן 5–6" ? ["k"] : ["kg"];
  const ends = band.replace(/[׳״]/g, "").split("–").map((x) => LETTERS.indexOf(x) + 1);
  const from = ends[0], to = ends.at(-1)!;
  if (ends.length > 2 || !from || !to || to < from) return [];
  return Array.from({ length: to - from + 1 }, (_, i) => String(from + i) as Grade);
}

/** What to look for on a lesson page; null when no tutor subject or grade fits the lesson. */
export function lessonNeed(lesson: { subject: string; band: string }): { subjects: Subject[]; grades: Grade[] } | null {
  const grades = bandGrades(lesson.band), found = RULES.find(([re]) => re.test(lesson.subject))?.[1] ?? [];
  if (!grades.length || !found.length) return null;
  // The year before school: parents look for first-grade preparation, not for a math or language tutor.
  const prep = grades.includes("k") && ["math", "hebrew", "reading"].includes(found[0]);
  return { subjects: prep ? ["first-grade", ...found] : found, grades };
}

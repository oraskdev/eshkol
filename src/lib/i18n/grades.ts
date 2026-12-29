import { ageReviewLabel } from "../learning/worksheet-age-review";
import type { Locale } from "./config";

const KINDERGARTEN: Record<Locale, string> = { he: "גן", ar: "الروضة", en: "Kindergarten", ru: "Детский сад" };
const ORDER = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"];
/** "ג" → "כיתה ג׳" / "الصف 3" / "Grade 3" / "Класс 3". */
export function gradeLabel(g: string, locale: Locale) {
  const n = ORDER.indexOf(g) + 1;
  if (locale === "ar" && n) return "الصف " + n;
  if (locale === "en" && n) return "Grade " + n;
  if (locale === "ru" && n) return "Класс " + n;
  return "כיתה " + (g.length === 1 ? g + "׳" : g[0] + "״" + g[1]);
}

/** A stored grade such as "ג׳" or "י״א" by its number; a word such as "גן" or "אקדמיה" from the dictionary. */
export function gradeName(g: string, t: ((he: string) => string) & { locale: Locale }) {
  const letters = g.replace(/[׳״]/g, "");
  return ORDER.includes(letters) ? gradeLabel(letters, t.locale) : t(g);
}

/**
 * "א׳–ג׳" → "الصفوف 1–3" / "Grades 1–3" / "Классы 1–3";
 * "גן 5–6" → "الروضة (5–6)" / "Kindergarten (5–6)" / "Детский сад (5–6)".
 */
export function bandLabel(band: string, locale: Locale) {
  if (locale === "he") return band;
  if (band === ageReviewLabel) {
    return { en: "Age suitability under review", ar: "ملاءمة العمر قيد المراجعة", ru: "Возрастная группа уточняется" }[locale];
  }
  const kg = /^גן (\d+)–(\d+)$/.exec(band);
  if (kg) return KINDERGARTEN[locale] + " (" + kg[1] + "–" + kg[2] + ")";
  const g = /^([א-ת]+)[׳״]?–([א-ת]+?)[׳״]?([א-ת]?)$/.exec(band.replace(/״(.)$/, "$1"));
  if (!g) return band;
  const num = (s: string) => ORDER.indexOf(s.replace(/[׳״]/g, "")) + 1;
  const a = num(g[1]), b = num(g[2] + g[3]);
  if (!a || !b) return band;
  if (locale === "ru") return "Классы " + a + "–" + b;
  return (locale === "ar" ? "الصفوف " : "Grades ") + a + "–" + b;
}

import type { Locale } from "./config";

const ORDER = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"];
/** "ג" → "כיתה ג׳" / "الصف 3" / "Grade 3". */
export function gradeLabel(g: string, locale: Locale) {
  const n = ORDER.indexOf(g) + 1;
  if (locale === "ar" && n) return "الصف " + n;
  if (locale === "en" && n) return "Grade " + n;
  return "כיתה " + (g.length === 1 ? g + "׳" : g[0] + "״" + g[1]);
}

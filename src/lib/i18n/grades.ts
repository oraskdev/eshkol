import type { Locale } from "./config";

const ORDER = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"];
/** "ג" → "כיתה ג׳" / "الصف 3" / "Grade 3". */
export function gradeLabel(g: string, locale: Locale) {
  const n = ORDER.indexOf(g) + 1;
  if (locale === "ar" && n) return "الصف " + n;
  if (locale === "en" && n) return "Grade " + n;
  return "כיתה " + (g.length === 1 ? g + "׳" : g[0] + "״" + g[1]);
}

/** "א׳–ג׳" → "الصفوف 1–3" / "Grades 1–3"; "גן 5–6" → "الروضة (5–6)" / "Kindergarten (5–6)". */
export function bandLabel(band: string, locale: Locale) {
  if (locale === "he") return band;
  const kg = /^גן (\d+)–(\d+)$/.exec(band);
  if (kg) return (locale === "ar" ? "الروضة" : "Kindergarten") + " (" + kg[1] + "–" + kg[2] + ")";
  const g = /^([א-ת]+)[׳״]?–([א-ת]+?)[׳״]?([א-ת]?)$/.exec(band.replace(/״(.)$/, "$1"));
  if (!g) return band;
  const num = (s: string) => ORDER.indexOf(s.replace(/[׳״]/g, "")) + 1;
  const a = num(g[1]), b = num(g[2] + g[3]);
  if (!a || !b) return band;
  return (locale === "ar" ? "الصفوف " : "Grades ") + a + "–" + b;
}

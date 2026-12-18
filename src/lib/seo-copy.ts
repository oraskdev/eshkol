// Hebrew search-snippet copy that is shown only to Hebrew searches, not as visible page text.
export const MAGAZINE_SEARCH = [
  "מגזין למורים ולהורים – מערכי שיעור ופעילויות לכיתה | KitaAlef",
  "מגזין הלמידה של KitaAlef: מערכי שיעור, פעילויות לכיתה ומדריכים למורים, לגננות ולהורים, מהגן ועד התיכון.",
] as const;
/** Appended to a calculator's name in its search title when it still fits. */
export const TOOL_TITLE_TAG = " – מחשבון עם הסבר ודוגמה | KitaAlef";

/** "לכיתות ד׳–ו׳", "לכיתה א׳", "לגן 5–6", or "" for an unknown band. */
export function bandPhrase(band: string | undefined) {
  const b = (band ?? "").trim();
  if (!b) return "";
  if (b.startsWith("גן")) return "ל" + b;
  if (b === "אקדמיה") return "לסטודנטים";
  return (/[–-]/.test(b) ? "לכיתות " : "לכיתה ") + b;
}

/** A short worksheet intro gets the facts a searcher needs: printable, age, answers. */
export function worksheetDescription(intro: string, band: string | undefined) {
  const text = intro.trim();
  if (text.length >= 110) return text;
  const age = bandPhrase(band);
  return text + (/[.!?]$/.test(text) ? " " : ". ") + "דף עבודה להדפסה" + (age ? " " + age : "") + ", עם תשובות.";
}

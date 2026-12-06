const variants: Record<string, string> = {
  חשבון: "מתמטיקה",
  מתימטיקה: "מתמטיקה",
  מתמטיקה: "מתמטיקה",
  גיאומטריה: "גאומטריה",
  עלויות: "תקציב",
  "הגיל הרך": "גן",
  "גן ילדים": "גן",
  פסיכומטרי: "פסיכומטרי",
  תכנות: "מחשב",
  קוד: "מחשב",
  "כיתה יב": "י׳–י״ב",
  "כיתה יא": "י׳–י״ב",
  "כיתה י": "י׳–י״ב",
  "כיתה ט": "ז׳–ט׳",
  "כיתה ח": "ז׳–ט׳",
  "כיתה ז": "ז׳–ט׳",
  "כיתה א": "א׳–ג׳",
  "כיתה ב": "א׳–ג׳",
  "כיתה ג": "א׳–ג׳",
  "כיתה ד": "ד׳–ו׳",
  "כיתה ה": "ד׳–ו׳",
  "כיתה ו": "ד׳–ו׳",
};
export function normalizeSearch(value: string) {
  let s = value
    .normalize("NFKD")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[׳״'"]/g, "")
    .toLowerCase()
    // Russian: ё is commonly written as е (NFKD splits it into е + U+0308).
    .replace(/ё/g, "е");
  for (const [variant, canonical] of Object.entries(variants))
    s = s.split(variant).join(canonical);
  return s
    .replace(/[׳״'"]/g, "")
    .replace(/[-–־]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const grades = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"];
function schoolRange(band: string) {
  const parts = band.replace(/[׳״'"]/g, "").split(/[–־-]/);
  if (parts.length > 2) return null;
  const low = grades.indexOf(parts[0]),
    high = grades.indexOf(parts.at(-1)!);
  return low >= 0 && high >= low ? [low, high] : null;
}
// A worksheet for grades 3–4 is discoverable from both elementary age groups.
export function matchesLearningBand(actual: string, selected?: string) {
  if (!selected || actual === selected) return true;
  if (actual === "גן" || selected === "גן")
    return actual.startsWith("גן") && selected.startsWith("גן");
  const a = schoolRange(actual),
    b = schoolRange(selected);
  return !!a && !!b && a[0] <= b[1] && b[0] <= a[1];
}

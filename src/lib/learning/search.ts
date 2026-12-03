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
    .toLowerCase();
  for (const [variant, canonical] of Object.entries(variants))
    s = s.split(variant).join(canonical);
  return s
    .replace(/[׳״'"]/g, "")
    .replace(/[-–־]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

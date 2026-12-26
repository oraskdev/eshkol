import { gradeLabel } from "@/lib/i18n/grades";
import type { Locale } from "@/lib/i18n/config";
import { CITIES } from "./cities";

/** Fixed choices of the tutor form. Shared by the browser and the server; the keys are stored, the Hebrew labels are translated. */
export const SUBJECTS = {
  "first-grade": "הכנה לכיתה א׳",
  reading: "קריאה וכתיבה",
  math: "חשבון ומתמטיקה",
  hebrew: "עברית ולשון",
  "hebrew-new": "עברית לעולים",
  english: "אנגלית",
  arabic: "ערבית",
  russian: "רוסית",
  french: "צרפתית",
  spanish: "ספרדית",
  science: "מדעים",
  physics: "פיזיקה",
  chemistry: "כימיה",
  biology: "ביולוגיה",
  history: "היסטוריה ואזרחות",
  literature: "ספרות ותנ״ך",
  computers: "מחשבים ותכנות",
  economics: "כלכלה וחשבונאות",
  psychometric: "פסיכומטרי",
  "special-ed": "הוראה מתקנת",
  homework: "עזרה בשיעורי בית",
  music: "מוזיקה",
} as const;
export type Subject = keyof typeof SUBJECTS;
export const SUBJECT_KEYS = Object.keys(SUBJECTS) as Subject[];

export const GRADE_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט", "י", "יא", "יב"] as const;
export const GRADE_KEYS = ["kg", "k", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "adult"] as const;
export type Grade = (typeof GRADE_KEYS)[number];
const OTHER_GRADES: Partial<Record<Grade, string>> = { kg: "גן ילדים", k: "גן חובה", adult: "סטודנטים ומבוגרים" };

export const PLACES = { home: "אצל המורה", visit: "אצל התלמיד", online: "בזום" } as const;
export type Place = keyof typeof PLACES;
export const PLACE_KEYS = Object.keys(PLACES) as Place[];

export const TEACH_LANGS = { he: "עברית", ar: "ערבית", en: "אנגלית", ru: "רוסית", fr: "צרפתית", am: "אמהרית", es: "ספרדית", uk: "אוקראינית" } as const;
export type TeachLang = keyof typeof TEACH_LANGS;
export const TEACH_LANG_KEYS = Object.keys(TEACH_LANGS) as TeachLang[];

export const LIMITS = { name: [2, 40], subjects: 6, description: [60, 600], price: [20, 1000], ads: 3 } as const;

/** Why an ad was sent back. The key is stored; the text is translated for the tutor. */
export const REJECT_REASONS = {
  contact: "בטקסט מופיעים פרטי קשר או קישור. הורים יפנו אליך דרך האתר, לכן יש להסיר אותם.",
  unclear: "חסר תיאור ברור של השיעורים. כדאי לכתוב מה מלמדים, למי ואיך.",
  mismatch: "התחום, הכיתות או המחיר אינם תואמים את התיאור.",
  scope: "הלוח מיועד לשיעורים פרטיים בלבד.",
  person: "המודעה כוללת שם או פרטים של אדם אחר, או פרטים של ילדים.",
  content: "הטקסט אינו מתאים לאתר לימודים לילדים.",
} as const;
/** Why a parent reports an ad. */
export const REPORT_REASONS = {
  details: "הפרטים אינם נכונים",
  scope: "זו לא מודעה של שיעורים פרטיים",
  content: "הטקסט פוגעני או לא מתאים לילדים",
  safety: "חשש לבטיחות של ילדים",
} as const;
export type ReportReason = keyof typeof REPORT_REASONS;
export const CONTACT = { message: [20, 1000], perDay: 10 } as const;

export type RejectReason = keyof typeof REJECT_REASONS;

export type TutorAdData = {
  name: string;
  subjects: Subject[];
  grades: Grade[];
  /** Hebrew name from CITIES, another place as the tutor typed it, or "" for online only. */
  city: string;
  places: Place[];
  langs: TeachLang[];
  /** Both null means "by talk". */
  priceMin: number | null;
  priceMax: number | null;
  description: string;
};
export const EMPTY_AD: TutorAdData = { name: "", subjects: [], grades: [], city: "", places: [], langs: [], priceMin: null, priceMax: null, description: "" };

type T = (he: string) => string;
export function gradeName(g: Grade, t: T, locale: Locale) {
  return OTHER_GRADES[g] ? t(OTHER_GRADES[g]!) : gradeLabel(GRADE_LETTERS[Number(g) - 1], locale);
}
export function cityName(stored: string, locale: Locale) {
  const row = CITIES.find((c) => c[0] === stored);
  return row ? row[{ he: 0, ar: 1, en: 2, ru: 3 }[locale]] : stored;
}
export function priceText(ad: Pick<TutorAdData, "priceMin" | "priceMax">, t: T) {
  if (ad.priceMin === null) return t("מחיר לפי שיחה");
  return (ad.priceMax && ad.priceMax !== ad.priceMin ? ad.priceMin + "–" + ad.priceMax : String(ad.priceMin)) + " ₪ " + t("לשעה");
}

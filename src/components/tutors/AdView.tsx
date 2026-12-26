import type { Locale } from "@/lib/i18n/config";
import { cityName, gradeName, PLACES, priceText, SUBJECTS, TEACH_LANGS, type TutorAdData } from "@/lib/tutors/options";
import s from "./tutors.module.css";

/** One ad as plain facts; the description stays in the language it was written in. */
export function AdView({ ad, t, locale }: { ad: TutorAdData; t: (he: string) => string; locale: Locale }) {
  const facts: [string, string][] = [
    ["תחומים", ad.subjects.map((k) => t(SUBJECTS[k])).join(", ")],
    ["כיתות", ad.grades.map((g) => gradeName(g, t, locale)).join(", ")],
    ["איפה מלמדים", [cityName(ad.city, locale), ...ad.places.map((p) => t(PLACES[p]))].filter(Boolean).join(", ")],
    ["שפות הוראה", ad.langs.map((l) => t(TEACH_LANGS[l])).join(", ")],
    ["מחיר", priceText(ad, t)],
  ];
  return (
    <div className={s.ad}>
      <h3><bdi>{ad.name}</bdi></h3>
      <dl>{facts.map(([k, v]) => <div key={k}><dt>{t(k)}</dt><dd>{v || t("לא צוין")}</dd></div>)}</dl>
      <p dir="auto" className={s.text}>{ad.description}</p>
    </div>
  );
}

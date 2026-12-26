import type { Locale } from "@/lib/i18n/config";
import type { TutorSummary } from "@/lib/tutors/board";
import { cityName, gradeName, PLACES, priceText, TEACH_LANGS } from "@/lib/tutors/options";

type T = (he: string) => string;
/** The public details of an ad in one line: grades, place, languages, price. */
export function tutorFacts(ad: TutorSummary, t: T, locale: Locale) {
  return [
    ad.grades.map((g) => gradeName(g, t, locale)).join(", "),
    [cityName(ad.city, locale), ...ad.places.map((p) => t(PLACES[p]))].filter(Boolean).join(", "),
    ad.langs.map((l) => t(TEACH_LANGS[l])).join(", "),
    priceText(ad, t),
  ].filter(Boolean);
}
/** What the tutor did not state, so that a parent knows what to ask. */
export function notStated(ad: TutorSummary, t: T) {
  const missing = [!ad.grades.length && "כיתות", !ad.places.length && "איפה מלמדים", !ad.langs.length && "שפות הוראה"].filter((x) => typeof x === "string");
  return missing.length ? t("לא צוין:") + " " + missing.map((x) => t(x)).join(", ") + ". " + t("כדאי לשאול את המורה.") : "";
}
/** What a parent should do before a first lesson. Shown on the board and next to the contact form. */
export function SafetyTips({ t }: { t: T }) {
  return (
    <section aria-labelledby="safety">
      <h2 id="safety">{t("לפני שמתחילים")}</h2>
      <ul>
        {["היו נוכחים בפגישה הראשונה, גם בזום.", "בקשו לדבר עם הורים של תלמידים אחרים.", "אל תשלמו לפני שהשיעור התקיים.", "אל תמסרו פרטים מזהים של הילד לפני שהכרתם את המורה."].map((x) => <li key={x}>{t(x)}</li>)}
      </ul>
      <p>{t("הפרטים נמסרו על ידי המורים. KitaAlef לא בדק אותם.")}</p>
    </section>
  );
}

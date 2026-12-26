import Link from "next/link";
import type { Locale } from "@/lib/i18n/config";
import { bandLabel } from "@/lib/i18n/grades";
import { boardView, tutorsFor } from "@/lib/tutors/board";
import { lessonNeed } from "@/lib/tutors/lesson";
import { cityName, PLACES, priceText, SUBJECTS, TEACH_LANGS } from "@/lib/tutors/options";
import s from "./tutors.module.css";

type T = ((he: string) => string) & { locale: Locale };

/**
 * Matching tutors at the end of a lesson. Visitors see it only once the board is open and
 * someone fits; before that a super admin sees a labelled preview.
 */
export async function LessonTutors({ lesson, t }: { lesson: { subject: string; band: string }; t: T }) {
  const need = lessonNeed(lesson);
  if (!need) return null;
  // The box is an extra: a failure here must not take the lesson down.
  const found = await load(need, t.locale).catch(() => null);
  if (!found || (!found.tutors.length && !found.preview)) return null;
  return (
    <aside className={s.box} aria-labelledby="lesson-tutors">
      <h2 id="lesson-tutors">{t("להורים: מחפשים מורה פרטי?")}</h2>
      <p>{t(SUBJECTS[need.subjects[0]])} · {bandLabel(lesson.band, t.locale)}</p>
      {found.preview && <small>{t("תצוגה מקדימה: רק מנהלי האתר רואים את התיבה עד שהלוח ייפתח להורים.")}</small>}
      {found.tutors.length ? (
        <ul>
          {found.tutors.map((ad, i) => (
            <li key={i}>
              <strong>{ad.subjects.map((k) => t(SUBJECTS[k])).join(", ")}</strong>
              {[
                [cityName(ad.city, t.locale), ...ad.places.map((p) => t(PLACES[p]))].filter(Boolean).join(", "),
                ad.langs.map((l) => t(TEACH_LANGS[l])).join(", "),
                priceText(ad, t),
              ].join(" · ")}
            </li>
          ))}
        </ul>
      ) : <p>{t("עוד אין מורה מאושר שמתאים לשיעור הזה.")}</p>}
      <p><Link href={`/tutors?subject=${need.subjects[0]}${need.grades.length === 1 ? "&grade=" + need.grades[0] : ""}${found.preview ? "&preview=1" : ""}`} prefetch={false}>{t("לכל המורים הפרטיים")}</Link></p>
      <small>{t("הפרטים נמסרו על ידי המורים. KitaAlef לא בדק אותם.")}</small>
    </aside>
  );
}
async function load(need: NonNullable<ReturnType<typeof lessonNeed>>, locale: Locale) {
  const view = await boardView();
  if (view === "closed") return null;
  return { preview: view === "preview", tutors: await tutorsFor(need, locale) };
}

import Link from "next/link";
import { localePath, NUMBER_LOCALE, type Locale } from "@/lib/i18n/config";
import { CITIES } from "@/lib/tutors/cities";
import { searchTutors, type Filters } from "@/lib/tutors/board";
import { cityName, GRADE_KEYS, gradeName, LIMITS, SUBJECT_KEYS, SUBJECTS, TEACH_LANG_KEYS, TEACH_LANGS } from "@/lib/tutors/options";
import { notStated, SafetyTips, tutorFacts } from "./Facts";
import s from "./tutors.module.css";

type T = ((he: string) => string) & { locale: Locale };
const href = (f: Filters, extra: Record<string, string>) => {
  const q = new URLSearchParams(Object.entries(f).map(([k, v]) => [k, v === true ? "1" : String(v)]));
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  return "/tutors" + (q.size ? "?" + q : "");
};

/** The list for parents: a plain GET form, so it works without JavaScript and every search has an address. */
export async function Board({ t, filters, page, member, preview }: { t: T; filters: Filters; page: number; member: boolean; preview: boolean }) {
  const { locale } = t, keep: Record<string, string> = preview ? { preview: "1" } : {};
  const found = await searchTutors(filters, { locale, member, page });
  const select = (name: string, label: string, options: [string, string][], value?: string) => (
    <label>{t(label)}
      <select name={name} defaultValue={value ?? ""}><option value="">{t("הכול")}</option>{options.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
    </label>
  );
  return (
    <>
      <form action={localePath(locale, "/tutors")} className={s.filters} role="search" aria-label={t("חיפוש מורה")}>
        {preview && <input type="hidden" name="preview" value="1" />}
        {select("subject", "תחום", SUBJECT_KEYS.map((k) => [k, t(SUBJECTS[k])]), filters.subject)}
        {select("grade", "כיתה", GRADE_KEYS.map((k) => [k, gradeName(k, t, locale)]), filters.grade)}
        <label>{t("עיר")}<input name="city" list="tutor-cities" maxLength={40} defaultValue={filters.city && cityName(filters.city, locale)} /></label>
        <datalist id="tutor-cities">{CITIES.map((c) => <option key={c[0]} value={cityName(c[0], locale)} />)}</datalist>
        {select("lang", "שפת הוראה", TEACH_LANG_KEYS.map((k) => [k, t(TEACH_LANGS[k])]), filters.lang)}
        <label>{t("עד כמה לשעה (₪)")}<input name="max" type="number" inputMode="numeric" min={LIMITS.price[0]} max={LIMITS.price[1]} defaultValue={filters.max} /></label>
        <label className={s.tick}><input type="checkbox" name="online" value="1" defaultChecked={filters.online} /><span>{t("רק בזום")}</span></label>
        <p className={s.row}>
          <button className="market-button">{t("חיפוש")}</button>
          {Object.keys(filters).length > 0 && <Link prefetch={false} href={href({}, keep)}>{t("ניקוי הסינון")}</Link>}
        </p>
      </form>
      <section aria-labelledby="results">
        <h2 id="results">{t("מורים שמתאימים לחיפוש:")} {found.total.toLocaleString(NUMBER_LOCALE[locale])}</h2>
        {!member && found.total > 0 && <p className={s.hint}>{t("שמות המורים והתיאור המלא מוצגים אחרי הרשמה חינמית.")}</p>}
        {!found.total && (
          <p>
            {t("עוד אין מורה שמתאים לכל התנאים.")}{" "}
            {(filters.city || filters.max) && <Link prefetch={false} href={href({ ...filters, city: undefined, max: undefined, online: true } as Filters, keep)}>{t("חיפוש מורים שמלמדים בזום")}</Link>}
          </p>
        )}
        <ul className={s.list}>
          {found.items.map((ad) => (
            <li key={ad.id}>
              <h3>{ad.subjects.map((k) => t(SUBJECTS[k])).join(", ")}</h3>
              {ad.name && <p><strong><bdi>{ad.name}</bdi></strong></p>}
              <p>{tutorFacts(ad, t, locale).join(" · ")}</p>
              {notStated(ad, t) && <p className={s.hint}>{notStated(ad, t)}</p>}
              {ad.description && <p dir="auto" className={s.clip}>{ad.description}</p>}
              <Link prefetch={false} rel="nofollow" href={"/tutors/" + ad.id} aria-label={t("לפרטים ולפנייה למורה") + ": " + (ad.name ?? ad.subjects.map((k) => t(SUBJECTS[k])).join(", "))}>{t("לפרטים ולפנייה למורה")}</Link>
            </li>
          ))}
        </ul>
        {found.pages > 1 && (
          <nav className={s.row} aria-label={t("עמודים")}>
            {found.page > 1 && <Link prefetch={false} rel="prev nofollow" href={href(filters, { ...keep, page: String(found.page - 1) })}>{t("לעמוד הקודם")}</Link>}
            <span><bdi>{found.page}/{found.pages}</bdi></span>
            {found.page < found.pages && <Link prefetch={false} rel="next nofollow" href={href(filters, { ...keep, page: String(found.page + 1) })}>{t("לעמוד הבא")}</Link>}
          </nav>
        )}
      </section>
      <SafetyTips t={t} />
    </>
  );
}

import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { israelDate, toDateInput } from "@/lib/dates";
import { calendars, calendarOutlook } from "@/lib/learning/calendar-collections";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { publicMetadata } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { DATE_LOCALE, type Locale } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }> };
async function collection(params: Props["params"]) {
  const { slug } = await params;
  return calendars.find((c) => c.slug === slug) ?? notFound();
}
export async function generateMetadata({ params }: Props) {
  const c = await collection(params);
  return publicMetadata(
    "/calendars/" + c.slug,
    c.title + " | KitaAlef",
    c.scope,
  );
}
const formatted = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
export default async function Page({ params }: Props) {
  const c = await collection(params);
  const t = await getT();
  const day = toDateInput(israelDate());
  const { active, next, nextStart } = calendarOutlook(c.dates, day);
  return (
    <SiteFrame>
      <article className="library hub-calendars">
        <nav aria-label={t("נתיב ניווט")}>
          <Link href="/">{t("בית")}</Link> / <Link href="/calendars">{t("לוחות שנה")}</Link>
        </nav>
        <header className="hub-banner">
          <h1>{c.title}</h1>
          <p>{c.scope}</p>
        </header>
        <p>{c.note}</p>
        <section className="calendar-outlook" aria-labelledby="calendar-outlook-title">
          <h2 id="calendar-outlook-title">{t("מצב הלוח ליום")} <time dateTime={day}>{formatted(day, t.locale)}</time></h2>
          {active.length > 0 && <div>
            <h3>{t("פעיל היום")}</h3>
            <ul>{active.map(i => <li key={i}>
              <a href={`#calendar-period-${i + 1}`}>{c.dates[i][0]}</a>
              {" · "}{t("סיום")} <time dateTime={c.dates[i][2]}>{formatted(c.dates[i][2], t.locale)}</time>
            </li>)}</ul>
          </div>}
          {nextStart && <div>
            <h3>{t("המועד הבא בלוח")} · <time dateTime={nextStart}>{formatted(nextStart, t.locale)}</time></h3>
            <ul>{next.map(i => <li key={i}><a href={`#calendar-period-${i + 1}`}>{c.dates[i][0]}</a></li>)}</ul>
          </div>}
          {!nextStart && <p>{t("אין ברשימה מועד נוסף שמתחיל אחרי היום.")}</p>}
        </section>
        <div className="public-sample" aria-label={t("תצוגה מקדימה של הלוח")}><table>
          <caption>{t("מועדים נבחרים")} · {c.year ?? t("תשפ״ז")}</caption>
          <thead>
            <tr>
              <th>{t("מועד")}</th>
              <th>{t("התחלה")}</th>
              <th>{t("סיום")}</th>
            </tr>
          </thead>
          <tbody>
            {c.dates.map(([title, start, end], index) => (
              <tr key={index} id={`calendar-period-${index + 1}`}>
                <th scope="row">{title}</th>
                <td>
                  <time dateTime={start}>{formatted(start, t.locale)}</time>
                </td>
                <td>
                  <time dateTime={end}>{formatted(end, t.locale)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p>
          {c.checked ? (
            <>
              {t("בדיקת מקור ·")} <time dateTime={c.checked}>{formatted(c.checked, t.locale)}</time>.
            </>
          ) : (
            t("בדיקת מקור · 3 בדצמבר 2026.")
          )}{" "}
          <a href={c.source}>{t("ללוח הרשמי המלא ולעדכונים")}</a>
          {c.also && <> · <a href={c.also.url}>{c.also.label}</a></>}
        </p>
      </article>
    </SiteFrame>
  );
}

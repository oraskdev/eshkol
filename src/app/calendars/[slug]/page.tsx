import { CalendarText } from "@/components/learning/CalendarText";
import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { israelDate, toDateInput } from "@/lib/dates";
import { calendars, calendarWindow, calendarOutlook, calendarPeriodDays, validCalendarDay } from "@/lib/learning/calendar-collections";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { breadcrumbLd, publicMetadata } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { DATE_LOCALE, localePath, type Locale } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ on?: string | string[]; through?: string | string[] }> };
async function collection(params: Props["params"]) {
  const { slug } = await params;
  return calendars.find((c) => c.slug === slug) ?? notFound();
}
export async function generateMetadata({ params, searchParams }: Props) {
  const c = await collection(params);
  const metadata = publicMetadata(
    "/calendars/" + c.slug,
    c.title + " | KitaAlef",
    c.scope,
  );
  const { on, through } = await searchParams;
  return on === undefined && through === undefined ? metadata : { ...metadata, robots: { index: false, follow: true } };
}
const formatted = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
export default async function Page({ params, searchParams }: Props) {
  const c = await collection(params);
  const t = await getT();
  const adjacent = c.adjacentYear && calendars.find(item => item.slug === c.adjacentYear);
  const today = toDateInput(israelDate());
  const { on, through } = await searchParams;
  const selectingRange = through !== undefined && through !== "";
  const range = selectingRange ? calendarWindow(c.dates, on, through) : null;
  const invalid = (on !== undefined && !validCalendarDay(on)) || (selectingRange && !range);
  const day = validCalendarDay(on) ? on : today;
  const directory = localePath(t.locale, "/calendars");
  const calendarPath = localePath(t.locale, "/calendars/" + c.slug);
  const { active, next, nextStart, nextChange, previousChange } = calendarOutlook(c.dates, day);
  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(
        breadcrumbLd([["בית", "/"], ["לוחות שנה", "/calendars"], [c.title, "/calendars/" + c.slug]]),
      ) }} />
      <article className="library hub-calendars">
        <nav aria-label={t("נתיב ניווט")}>
          <Link href={localePath(t.locale, "/")}>{t("בית")}</Link> / <Link href={directory + (validCalendarDay(on) ? "?on=" + on + (range ? "&through=" + range.through : "") + "#calendar-directory" : "")}>{t("לוחות שנה")}</Link>
        </nav>
        <header className="hub-banner">
          <h1><CalendarText>{c.title}</CalendarText></h1>
          <p><CalendarText>{c.scope}</CalendarText></p>
        </header>
        {adjacent && (
          <p lang="he" dir="rtl">
            <Link href={localePath(t.locale, "/calendars/" + adjacent.slug)} prefetch={false}>
              <CalendarText>{adjacent.title}</CalendarText>
            </Link>
          </p>
        )}
        <p>{c.note}</p>
        <section id="calendar-outlook" className="calendar-outlook" aria-labelledby="calendar-outlook-title">
          <h2 id="calendar-outlook-title">
            {invalid ? t("בדיקת מועדים בלוח") : range ? <>
              {t("מועדים בטווח שנבחר")} · <time dateTime={day}>{formatted(day, t.locale)}</time>
              {" – "}<time dateTime={range.through}>{formatted(range.through, t.locale)}</time>
            </> : <>{t("מצב הלוח ליום")} <time dateTime={day}>{formatted(day, t.locale)}</time></>}
          </h2>
          <form key={day + ":" + through} className="calendar-search" action={calendarPath + "#calendar-outlook"}>
            <label>{t("בחירת תאריך בלוח זה")}
              <input type="date" name="on" defaultValue={day} required />
            </label>
            <label>{t("עד תאריך (לא חובה)")}
              <input type="date" name="through" defaultValue={validCalendarDay(through) ? through : ""} />
            </label>
            <button type="submit">{t("הצגת מועדים")}</button>
          </form>
          {invalid ? <p role="alert">{t("בחרו תאריכים תקינים. תאריך הסיום צריך לחול ביום ההתחלה או אחריו.")}</p> :
          range ? <div className="calendar-range">
            <p>{t("ימים בטווח שבהם חל לפחות מועד אחד")} <strong>{range.covered} {t("מתוך")} {range.days}</strong></p>
            <p>{t("כל יום נספר פעם אחת. מוצגים רק החלקים החופפים לטווח שנבחר.")}</p>
            {range.periods.length ? <ul>{range.periods.map(({index,start,end}) =>
              <li key={index}>
                <a href={"#calendar-period-" + (index + 1)}>{c.dates[index][0]}</a>
                {" · "}<time dateTime={start}>{formatted(start, t.locale)}</time>
                {end !== start && <>{" – "}<time dateTime={end}>{formatted(end, t.locale)}</time></>}
              </li>
            )}</ul> : <p>{t("אין מועדים רשומים בטווח שנבחר.")}</p>}
            {range.gaps.length > 0 && <details className="calendar-gaps">
              <summary>{t("ימים ללא מועד רשום בלוח זה")} ({range.days - range.covered})</summary>
              <p>{t("הלוח מציג מועדים נבחרים בלבד. ייתכנו לימודים או בחינות גם בימים האלה.")}</p>
              <p>{t("בחרו תקופה כדי לבדוק אותה בכל הלוחות.")}</p>
              <ul>{range.gaps.map(({ start, end }) => (
                <li key={start}>
                  <Link prefetch={false} href={directory + "?on=" + start + "&through=" + end + "#calendar-directory"}>
                    <time dateTime={start}>{formatted(start, t.locale)}</time>
                    {start !== end && <>{" – "}<time dateTime={end}>{formatted(end, t.locale)}</time></>}
                  </Link>
                </li>
              ))}</ul>
            </details>}
            <Link href={calendarPath + "?on=" + day + "#calendar-outlook"}>{t("הצגת יום ההתחלה בלבד")}</Link>
          </div> : <>
          {active.length > 0 && <div>
            <h3>{day === today ? t("פעיל היום") : t("מועדים החלים בתאריך")}</h3>
            <ul>{active.map(i => <li key={i}>
              <a href={`#calendar-period-${i + 1}`}>{c.dates[i][0]}</a>
              {" · "}{t("סיום")} <time dateTime={c.dates[i][2]}>{formatted(c.dates[i][2], t.locale)}</time>
            </li>)}</ul>
          </div>}
          {nextStart && <div>
            <h3>{t("המועד הבא בלוח")} · <time dateTime={nextStart}>{formatted(nextStart, t.locale)}</time></h3>
            <ul>{next.map(i => <li key={i}><a href={`#calendar-period-${i + 1}`}>{c.dates[i][0]}</a></li>)}</ul>
          </div>}
          {!nextStart && <p>{day === today ? t("אין ברשימה מועד נוסף שמתחיל אחרי היום.") : t("אין מועד נוסף אחרי התאריך שנבחר.")}</p>}
          {previousChange && <div className="calendar-previous-change">
            <Link href={calendarPath + "?on=" + previousChange + "#calendar-outlook"}>
              {t("מעבר ליום השינוי הקודם בלוח")} · <time dateTime={previousChange}>{formatted(previousChange, t.locale)}</time>
            </Link>
          </div>}
          {nextChange && <div className="calendar-next-change">
            <Link href={calendarPath + "?on=" + nextChange + "#calendar-outlook"}>
              {t("מעבר ליום הבא שבו משתנה הלוח")} · <time dateTime={nextChange}>{formatted(nextChange, t.locale)}</time>
            </Link>
          </div>}
          </>}
          {(day !== today || selectingRange || invalid) && <Link href={calendarPath}>{t("הצגת המצב להיום")}</Link>}
        </section>
        <div className="public-sample" aria-label={t("תצוגה מקדימה של הלוח")}><table>
          <caption>{t("מועדים נבחרים")} · {c.year ?? t("תשפ״ז")}<br />{t("משך כל תקופה כולל את יום ההתחלה ואת יום הסיום.")}</caption>
          <thead>
            <tr>
              <th>{t("מועד")}</th>
              <th>{t("התחלה")}</th>
              <th>{t.locale === "ru" ? t("סוף התקופה") : t("סיום")}</th>
              <th scope="col" aria-label={t("ימים קלנדריים")}>{t.locale === "ru" ? t("מספר ימים") : t("ימים קלנדריים")}</th>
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
                <td className="calendar-duration">{calendarPeriodDays(start, end)}</td>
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

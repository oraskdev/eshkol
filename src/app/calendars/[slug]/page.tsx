import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { calendars } from "@/lib/learning/calendar-collections";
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
            {c.dates.map(([title, start, end]) => (
              <tr key={title}>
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

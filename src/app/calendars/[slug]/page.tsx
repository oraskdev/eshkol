import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { calendars } from "@/lib/learning/calendar-collections";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { publicMetadata } from "@/lib/public-site";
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
const formatted = (iso: string) =>
  new Intl.DateTimeFormat("he-IL", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(iso));
export default async function Page({ params }: Props) {
  const c = await collection(params);
  return (
    <SiteFrame>
      <article className="library hub-calendars">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/calendars">לוחות שנה</Link>
        </nav>
        <header className="hub-banner">
          <h1>{c.title}</h1>
          <p>{c.scope}</p>
        </header>
        <p>{c.note}</p>
        <div className="public-sample" aria-label="תצוגה מקדימה של הלוח"><table>
          <caption>מועדים נבחרים · {c.year ?? "תשפ״ז"}</caption>
          <thead>
            <tr>
              <th>מועד</th>
              <th>התחלה</th>
              <th>סיום</th>
            </tr>
          </thead>
          <tbody>
            {c.dates.map(([title, start, end]) => (
              <tr key={title}>
                <th scope="row">{title}</th>
                <td>
                  <time dateTime={start}>{formatted(start)}</time>
                </td>
                <td>
                  <time dateTime={end}>{formatted(end)}</time>
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p>
          בדיקת מקור · 3 בדצמבר 2026.{" "}
          <a href={c.source}>ללוח הרשמי המלא ולעדכונים</a>
          {c.also && <> · <a href={c.also.url}>{c.also.label}</a></>}
        </p>
      </article>
    </SiteFrame>
  );
}

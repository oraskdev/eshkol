import Link from "next/link";
import type { hebrewCoverage } from "@/lib/growth/hebrew-coverage";

type Summary = ReturnType<ReturnType<typeof hebrewCoverage>["summarize"]>;

export function HebrewCoverage({ summary }: { summary: Summary }) {
  return <section id="hebrew-coverage" aria-labelledby="hebrew-heading">
    <h3 id="hebrew-heading">איפה חסרים דפים עם הוראות בעברית?</h3>
    {!summary ? <p>נתוני השפה אינם זמינים כעת.</p> : <>
      <p><strong>{summary.below} מתוך {summary.total.toLocaleString("he-IL")}</strong> שילובים עם פחות מעשרה דפים בעברית, ב־{summary.rows.length} צירופי גיל ומקצוע.</p>
      <p className="growth-muted">בדיקה נפרדת של המאגר הקבוע לפי שפת הדף. ברירת המחדל היא עברית. כל כתובת נספרת פעם אחת בכל רמה. דפי גן ללא קבוצת גיל אינם נכללים. הקישורים מציגים את כלל השפות בקטלוג.</p>
      {summary.rows.map(({ band, subject, levels }) =>
        <details key={JSON.stringify([band, subject])}>
          <summary style={{ paddingBlock: "0.8rem", cursor: "pointer" }}>{band} · {subject} · רמות להשלמה {levels.length}</summary>
          <ul>{levels.map(({ level, count, hebrew }) =>
            <li key={level} style={{ marginBlock: "0.8rem" }}>
              <Link prefetch={false} href={"/worksheets?" + new URLSearchParams({band, subject, level})}>{subject} · {band} · {level}</Link>
              {" — "}{hebrew} בעברית מתוך {count} בכלל הקטלוג. חסרים עוד {10 - hebrew} בעברית.
            </li>
          )}</ul>
        </details>)}
    </>}
  </section>;
}

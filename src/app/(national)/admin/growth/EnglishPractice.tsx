import Link from "next/link";
import type { englishPractice } from "@/lib/growth/english-practice";

const languages = { he: "עברית", ru: "רוסית", ar: "ערבית" };

function lessonCount(total: number) {
  return total === 1 ? "שיעור אחד" : total + " שיעורים";
}

export function EnglishPractice({ summary }: { summary: ReturnType<typeof englishPractice> }) {
  const complete = summary?.rows.filter(row => !row.gaps.length) ?? [];
  return <section id="english-practice" aria-labelledby="english-practice-heading">
    <h3 id="english-practice-heading">תרגול בשיעורי אנגלית לפי גיל ושפת ההסבר</h3>
    {!summary ? <p>נתוני שיעורי האנגלית אינם זמינים כעת.</p> : <>
      <p>בקטלוג {lessonCount(summary.total)}. ב־{summary.worked} יש דוגמה פתורה וב־{summary.interactive} יש גם בחירת תשובה עם משוב.</p>
      {summary.total === summary.interactive ? (
        <p>בכל שיעורי האנגלית שבקטלוג יש דוגמה פתורה ובחירה עם משוב. אפשר לפתוח שיעור מכל קבוצה לבדיקת התרגול.</p>
      ) : <p>ללא דוגמה פתורה — {lessonCount(summary.total - summary.worked)}. עם דוגמה אך ללא בחירה עם משוב — {lessonCount(summary.worked - summary.interactive)}. הקבוצות עם הכי הרבה פערים מופיעות תחילה.</p>}
      <p className="growth-muted">מלאי הקטלוג הציבורי כעת. כל כתובת נספרת פעם אחת בקבוצת הגיל של השיעור. הספירה מתארת את תוכן השיעורים ואינה מודדת הישגים של תלמידים.</p>
      <a href="/admin/growth/export?report=english-practice" download
        style={{ display: "inline-block", minHeight: 44, paddingBlock: 12 }}>
        הורדת ספירת שיעורים ופערים לפי גיל ושפה (CSV)
      </a>
      {summary.rows.filter(row => row.gaps.length).map(({ band, lang, total, worked, interactive, gaps }) => {
        const label = <><strong>{band} · {languages[lang]}</strong> — {lessonCount(total)}, {worked} עם דוגמה פתורה, {interactive} עם משוב</>;
        return <details key={band + lang}>
          <summary style={{ minHeight: 44, paddingBlock: 12, cursor: "pointer" }}>{label}</summary>
          {[false, true].map(hasExample => {
            const lessons = gaps.filter(item => item.worked === hasExample);
            if (!lessons.length) return null;
            return <div key={String(hasExample)}>
              <h4>{hasExample ? "להוסיף בחירה עם משוב" : "להוסיף דוגמה פתורה ובחירה עם משוב"} · {lessonCount(lessons.length)}</h4>
              <ul>{lessons.map(item => <li key={item.slug} style={{ marginBlock: "0.8rem", overflowWrap: "anywhere" }}>
                <Link prefetch={false} href={"/learn/" + item.slug + (hasExample ? "#worked-explanation" : "")}>
                  <bdi lang={lang} dir={lang === "ru" ? "ltr" : "rtl"}>{item.title}</bdi>
                </Link>
              </li>)}</ul>
            </div>;
          })}
        </details>;
      })}
      {complete.length > 0 && <details>
        <summary style={{ minHeight: 44, paddingBlock: 12, cursor: "pointer" }}>
          קבוצות שבהן יש משוב בכל השיעורים ({complete.length})
        </summary>
        {complete.map(({ band, lang, total, sample }) => <p key={band + lang}>
          <strong>{band} · {languages[lang]}</strong> — {lessonCount(total)}
          {sample && <>
            <br />
            <Link prefetch={false} href={"/learn/" + sample.slug + "#worked-explanation"}
              style={{ display: "inline-block", minHeight: 44, paddingBlock: 12, overflowWrap: "anywhere" }}>
              <bdi lang={lang} dir={lang === "ru" ? "ltr" : "rtl"}>{sample.title}</bdi>
            </Link>
          </>}
        </p>)}
      </details>}
    </>}
  </section>;
}

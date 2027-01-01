import Link from "next/link";
import type { englishPractice } from "@/lib/growth/english-practice";

const languages = { he: "עברית", ru: "רוסית", ar: "ערבית" };

function lessonCount(total: number) {
  return total === 1 ? "שיעור אחד" : total + " שיעורים";
}

export function EnglishPractice({ summary }: { summary: ReturnType<typeof englishPractice> }) {
  return <section id="english-practice" aria-labelledby="english-practice-heading">
    <h3 id="english-practice-heading">תרגול בשיעורי אנגלית לפי גיל ושפת ההסבר</h3>
    {!summary ? <p>נתוני שיעורי האנגלית אינם זמינים כעת.</p> : <>
      <p>בקטלוג {lessonCount(summary.total)}. ב־{summary.worked} יש דוגמה פתורה וב־{summary.interactive} יש גם בחירת תשובה עם משוב.</p>
      <p>ללא דוגמה פתורה — {lessonCount(summary.total - summary.worked)}. עם דוגמה אך ללא בחירה עם משוב — {lessonCount(summary.worked - summary.interactive)}.</p>
      <p className="growth-muted">מלאי הקטלוג הציבורי כעת. כל כתובת נספרת פעם אחת בקבוצת הגיל של השיעור. הרשימה מסודרת לפי מספר השיעורים שעדיין חסרה בהם בחירה עם משוב.</p>
      {summary.rows.map(({ band, lang, total, worked, interactive, gaps }) => {
        const label = <><strong>{band} · {languages[lang]}</strong> — {lessonCount(total)}, {worked} עם דוגמה פתורה, {interactive} עם משוב</>;
        return gaps.length ? <details key={band + lang}>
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
        </details> : <p key={band + lang}>{label}</p>;
      })}
    </>}
  </section>;
}

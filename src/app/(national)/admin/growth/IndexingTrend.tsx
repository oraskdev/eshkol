import { prisma } from "@/lib/db";
import { indexingTrend } from "@/lib/growth/indexing-trend";

const count = (n: number | null | undefined) => n == null ? "—" : n.toLocaleString("he-IL");

export async function IndexingTrend() {
  const rows = await prisma.seoCoverageSnapshot.findMany({
    select: { date: true, totalUrls: true, inspected: true, indexed: true, updatedAt: true },
    orderBy: { date: "desc" }, take: 7,
  }).catch(() => null);
  const trend = rows && indexingTrend(rows, new Date());
  if (!trend) return <p id="indexing-history" role="status">{rows
    ? "אין עדיין נתוני אינדוקס תקינים. מפת האתר לבדה אינה מעידה על אינדוקס."
    : "טעינת נתוני האינדוקס נכשלה. נסו שוב מאוחר יותר."}</p>;
  const iso = trend.updatedAt.toISOString();
  return <section id="indexing-history" aria-labelledby="indexing-heading">
    <h3 id="indexing-heading">כמה כתובות מופיעות באינדקס של Google?</h3>
    <p>עדכון הסיכום האחרון<br/><time dateTime={iso} dir="ltr">{iso.slice(0, 16).replace("T"," ")} UTC</time></p>
    {trend.stale && <p role="status">הסיכום בן יומיים לפחות. כדאי לבדוק את תהליך העדכון.</p>}
    <p>לכל כתובת מוצגת תוצאת הבדיקה האחרונה הידועה במועד הסיכום. הבדיקות נערכו בתאריכים שונים. עלייה יכולה לנבוע מבדיקת כתובות נוספות.</p>
    <p>שבעת הימים עד הסיכום האחרון, ללא תלות בטווח הביקורים</p>
    <ol className="indexing-days" role="list">
      {trend.days.map(({ date, counts }) => <li key={date}>
        <time dateTime={date} dir="ltr">{date}</time>
        {counts ? <dl>
          <div><dt>במפות</dt><dd>{count(counts.totalUrls)}</dd></div>
          <div><dt>נבדקו</dt><dd>{count(counts.inspected)}</dd></div>
          <div><dt>באינדקס</dt><dd>{count(counts.indexed)}</dd></div>
          <div><dt>טרם נבדקו</dt><dd>{count(counts.uninspected)}</dd></div>
        </dl> : <span>אין סיכום ליום זה</span>}
      </li>)}
    </ol>
    <p className="growth-muted">מקף מציין שטרם בוצעו בדיקות. נתוני האינדוקס אינם מדד לביקורים או לקליקים.</p>
  </section>;
}

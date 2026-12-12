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
    <h3 id="indexing-heading">אילו כתובות מופיעות באינדקס של Google?</h3>
    <p>עדכון הסיכום האחרון <time dateTime={iso} dir="ltr">{iso.slice(0, 16).replace("T"," ")} UTC</time></p>
    {trend.stale && <p role="status">הסיכום בן יומיים לפחות. כדאי לבדוק את תהליך העדכון.</p>}
    <p>לכל כתובת מוצגת תוצאת הבדיקה האחרונה הידועה במועד הסיכום. הבדיקות נערכו בתאריכים שונים. עלייה יכולה לנבוע מבדיקת כתובות נוספות.</p>
    <div className="growth-table" role="region" aria-label="היסטוריית בדיקות כתובות" tabIndex={0}>
      <table>
        <caption>שבעת הימים עד הסיכום האחרון, ללא תלות בטווח הביקורים</caption>
        <thead><tr><th scope="col">תאריך UTC</th><th scope="col">במפות</th><th scope="col">נבדקו</th><th scope="col">באינדקס מתוך הנבדקות</th><th scope="col">טרם נבדקו</th></tr></thead>
        <tbody>{trend.days.map(({date, counts}) => <tr key={date}>
          <th scope="row"><bdi dir="ltr">{date}</bdi></th>
          {counts ? <><td>{count(counts.totalUrls)}</td><td>{count(counts.inspected)}</td>
            <td>{count(counts.indexed)}</td><td>{count(counts.uninspected)}</td></>
            : <td colSpan={4}>אין סיכום ליום זה</td>}
        </tr>)}</tbody>
      </table>
    </div>
    <p className="growth-muted">מקף מציין שטרם בוצעו בדיקות. נתוני האינדוקס אינם מדד לביקורים או לקליקים.</p>
  </section>;
}

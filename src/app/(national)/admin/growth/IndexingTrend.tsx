import { prisma } from "@/lib/db";
import { indexingTrend, inspectionStates, sectionCoverage } from "@/lib/growth/indexing-trend";

const count = (n: number | null | undefined) => n == null ? "—" : n.toLocaleString("he-IL");

export async function IndexingTrend() {
  const rows = await prisma.seoCoverageSnapshot.findMany({
    select: { date: true, totalUrls: true, inspected: true, indexed: true, bySection:true, byState:true, updatedAt: true },
    orderBy: { date: "desc" }, take: 7,
  }).catch(() => null);
  const trend = rows && indexingTrend(rows, new Date());
  if (!trend) return <p id="indexing-history" role="status">{rows
    ? "אין עדיין נתוני אינדוקס תקינים. מפת האתר לבדה אינה מעידה על אינדוקס."
    : "טעינת נתוני האינדוקס נכשלה. נסו שוב מאוחר יותר."}</p>;
  const iso = trend.updatedAt.toISOString();
  const latest = trend.days[0].counts!;
  const totals = { ...latest, indexed: latest.indexed ?? 0 };
  const sections = sectionCoverage(latest.bySection, totals, latest.byState);
  const states = inspectionStates(latest.byState, totals);
  return <section id="indexing-history" aria-labelledby="indexing-heading">
    <h3 id="indexing-heading">כמה כתובות מופיעות באינדקס של Google?</h3>
    <p>עדכון הסיכום האחרון<br/><time dateTime={iso} dir="ltr">{iso.slice(0, 16).replace("T"," ")} UTC</time></p>
    {trend.stale && <p role="status">הסיכום בן יומיים לפחות. כדאי לבדוק את תהליך העדכון.</p>}
    <p>לכל כתובת מוצגת תוצאת הבדיקה האחרונה הידועה במועד הסיכום. הבדיקות נערכו בתאריכים שונים. עלייה יכולה לנבוע מבדיקת כתובות נוספות.</p>
    <details id="indexing-sections">
      <summary>בדיקות לפי תחום באתר · <bdi dir="ltr">{latest.date}</bdi></summary>
      <p>התחומים מסודרים לפי מספר הכתובות שנבדקו ללא אישור אינדוקס. גם שגיאת בדיקה נכללת כאן. כתובות שטרם נבדקו נספרות בנפרד.</p>
      {sections ? <ul className="indexing-days" role="list">
        {sections.map(row => <li key={row.label}>
          <strong>{row.label}</strong>
          <dl>
            <div><dt>במפות</dt><dd>{count(row.total)}</dd></div>
            <div><dt>נבדקו</dt><dd>{count(row.inspected)}</dd></div>
            <div><dt>באינדקס</dt><dd>{count(row.indexed)}</dd></div>
            <div><dt>ללא אישור</dt><dd>{count(row.unconfirmed)}</dd></div>
            <div><dt>טרם נבדקו</dt><dd>{count(row.pending)}</dd></div>
          </dl>
          {row.states && row.states.length > 0 && <details>
            <summary>מה כדאי לבדוק בתחום {row.label}?</summary>
            <ul>{row.states.map(state => <li key={state.label}>
              <b>{state.label} · {count(state.count)}</b>
              <p>{state.hint}</p>
            </li>)}</ul>
          </details>}
        </li>)}
      </ul> : <p>אין פירוט תואם לפי תחום לסיכום זה.</p>}
      <h4>תוצאות ללא אישור אינדוקס בכל האתר</h4>
      {!states ? <p>אין פירוט תואם לפי מצב הבדיקה.</p> :
        !latest.inspected ? <p>עדיין אין תוצאות בדיקה.</p> :
        !states.length ? <p>כל הכתובות שנבדקו קיבלו אישור אינדוקס.</p> :
        <ul>{states.map(row => <li key={row.label}>{row.label} · <b>{count(row.count)}</b></li>)}</ul>}
      {sections?.some(row => row.states === null) &&
        <p>אין בסיכום זה פירוט מאומת של מצבי הבדיקה לכל תחום. מוצגים רק הסכומים הזמינים.</p>}
      <p>בדוח הבדיקות אפשר לברר מה קרה לכל כתובת. ההמלצות מתייחסות לבדיקה האחרונה ואינן מבטיחות הכללה באינדקס.</p>
    </details>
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

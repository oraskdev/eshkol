import { prisma } from "@/lib/db";
import { indexingTrend, inspectionStates, reasonChanges, sectionChanges, sectionCoverage } from "@/lib/growth/indexing-trend";

const count = (n: number | null | undefined) => n == null ? "—" : n.toLocaleString("he-IL");

const change = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" });
const metrics = [
  ["totalUrls", "במפות"], ["inspected", "נבדקו"], ["indexed", "באינדקס"],
  ["unconfirmed", "ללא אישור"], ["uninspected", "טרם נבדקו"],
] as const;

function ChangeCounts({ values }: { values: Record<typeof metrics[number][0], number | null> }) {
  return <dl>{metrics.map(([key, label]) => {
    const delta = values[key];
    return <div key={key}><dt>{label}</dt><dd>
      <bdi dir="ltr">{delta == null ? "—" : change.format(delta)}</bdi>
    </dd></div>;
  })}</dl>;
}

export async function IndexingTrend() {
  const rows = await prisma.seoCoverageSnapshot.findMany({
    select: { date: true, totalUrls: true, inspected: true, indexed: true, bySection:true, byState:true, updatedAt: true },
    orderBy: { date: "desc" }, take: 7,
  }).catch(() => null);
  const trend = rows && indexingTrend(rows, new Date());
  if (!trend) return <p id="indexing-history" role="status">{rows
    ? "אין עדיין נתוני אינדוקס תקינים. מפת האתר לבדה אינה מעידה על אינדוקס."
    : "טעינת נתוני האינדוקס נכשלה. נסו שוב מאוחר יותר."}</p>;
  const { comparison } = trend;
  const iso = trend.updatedAt.toISOString();
  const latest = trend.days[0].counts!;
  const reasons = reasonChanges(trend.days);
  const changes = sectionChanges(latest, trend.days[1].counts);
  const totals = { ...latest, indexed: latest.indexed ?? 0 };
  const sections = sectionCoverage(latest.bySection, totals, latest.byState);
  const states = inspectionStates(latest.byState, totals);
  return <section id="indexing-history" aria-labelledby="indexing-heading">
    <h3 id="indexing-heading">כמה כתובות מופיעות באינדקס של Google?</h3>
    <p>עדכון הסיכום האחרון<br/><time dateTime={iso} dir="ltr">{iso.slice(0, 16).replace("T"," ")} UTC</time></p>
    {trend.stale && <p role="status">הסיכום בן יומיים לפחות. כדאי לבדוק את תהליך העדכון.</p>}
    <p>לכל כתובת מוצגת תוצאת הבדיקה האחרונה הידועה במועד הסיכום. הבדיקות נערכו בתאריכים שונים. עלייה יכולה לנבוע מבדיקת כתובות נוספות.</p>
    <details id="indexing-comparison">
      <summary>מה השתנה לעומת היום הקודם?</summary>
      <p>מ־<bdi dir="ltr">{trend.days[1].date}</bdi> עד <bdi dir="ltr">{latest.date}</bdi></p>
      {comparison ? <>
        <ul className="indexing-days" role="list"><li>
          <strong>שינוי נטו במספר הכתובות</strong>
          <ChangeCounts values={comparison} />
        </li></ul>
        {comparison.indexed == null && <p>באחד הסיכומים אין בדיקות, ולכן אי אפשר להשוות תוצאות אינדוקס.</p>}
        <details id="indexing-section-changes">
          <summary>באילו תחומים השתנו המספרים?</summary>
          {!changes ? <p>אין פירוט תואם לפי תחום בשני הימים הדרושים להשוואה.</p>
            : !changes.length ? <p>לא חל שינוי בסכומים לפי תחום. ייתכן שהכתובות עצמן השתנו.</p>
            : <>
              <p>מוצגים רק תחומים שבהם חל שינוי בסכומים, לפי העלייה במספר הכתובות שטרם נבדקו. מקף מציין שבאחד הימים לא היו תוצאות בדיקה בתחום.</p>
              <ul className="indexing-days" role="list">
                {changes.map(({label, delta}) => <li key={label}>
                  <strong>{label}</strong>
                  <ChangeCounts values={delta} />
                </li>)}
              </ul>
            </>}
        </details>
        <details id="indexing-reason-changes">
          <summary>אילו תוצאות בדיקה השתנו בכתובות ללא אישור?</summary>
          {!reasons ? <p>להשוואה דרושות בדיקות עם פירוט תוצאות שתואם לסיכום בכל אחד משני הימים.</p>
            : !reasons.length ? <p>מספר הכתובות בכל סוג תוצאה נשאר זהה.</p>
            : <>
              <p>מוצגות רק תוצאות שהמספר שלהן השתנה. שגיאת בדיקה משאירה את מצב האינדוקס לא ידוע.</p>
              <ul className="indexing-days" role="list">
                {reasons.map(row => <li key={row.label}>
                  <strong>{row.label}</strong>
                  <dl>
                    <div><dt>בסיכום הקודם</dt><dd>{count(row.before)}</dd></div>
                    <div><dt>בסיכום האחרון</dt><dd>{count(row.after)}</dd></div>
                    <div><dt>שינוי</dt><dd><bdi dir="ltr">{change.format(row.delta)}</bdi></dd></div>
                  </dl>
                  {row.hint && <p>{row.hint}</p>}
                </li>)}
              </ul>
            </>}
        </details>
        <p>הרכב הכתובות במפות עשוי להשתנות. ההפרשים אינם מראים כמה בדיקות נערכו ביום אחד או אילו כתובות נוספו לאינדקס של Google.</p>
      </> : <p>אין סיכום תקין ליום הקודם. לא ניתן לחשב את השינוי היומי.</p>}
    </details>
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

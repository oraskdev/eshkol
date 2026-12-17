import { measurementWindow } from "@/lib/growth/measurement-window";
import { ga4Comparison } from "@/lib/growth/ga4-comparison";
import { pairedViews } from "@/lib/growth/paired-views";
import { ga4EndDay, type GaDay } from "@/lib/growth/ga4";
import type { trafficDays } from "@/lib/growth/traffic-days";

function duration(minutes: number) {
  return Math.floor(minutes / 60) + " שעות" + (minutes % 60 ? " ו־" + minutes % 60 + " דקות" : "");
}

function WindowTimes({ times }: { times: readonly [string, string] }) {
  const show = (iso: string) => <time dir="ltr" dateTime={iso}>{iso.slice(0,16).replace("T", " ")}</time>;
  return <div>מ־{show(times[0])} עד {show(times[1])}</div>;
}

function ComparisonHours({ date, timeZone }: { date: string; timeZone?: string }) {
  const window = measurementWindow(date, timeZone);
  if (!window) return <p>לא ניתן לקבוע את שעות המדידה לתאריך זה.</p>;
  return <details className="comparison-hours">
    <summary>
      {window.same ? "שעות המדידה זהות" : "חפיפה של " + duration(window.overlapMinutes)}
      {" · "}<bdi>{date}</bdi>
    </summary>
    <p>כל השעות מוצגות לפי UTC. שעת הסיום שייכת ליום הבא.</p>
    <strong>יום באתר{window.same && " ובנכס Google"}</strong>
    <WindowTimes times={window.site} />
    {!window.same && <>
      <strong>יום בנכס Google לפי <bdi>{timeZone}</bdi> · {duration(window.propertyMinutes)}</strong>
      <WindowTimes times={window.google} />
      <p>בשעות שאינן משותפות, ביקור יכול להיכלל בתאריך אחר בכל דוח. אי אפשר לחשב מכך כמה צפיות עברו בין ימים.</p>
    </>}
  </details>;
}

export function Ga4Days({ days, local, checkedAt, timeZone }: {
  days: GaDay[];
  local: ReturnType<typeof trafficDays>["days"];
  checkedAt: string;
  timeZone?: string;
}) {
  const comparison = ga4Comparison(days, checkedAt, timeZone);
  const paired = pairedViews(days, local, checkedAt, timeZone);
  const byDate = new Map(local.map(day => [day.day, day]));
  const rows = days.map(day => {
    const site = byDate.get(day.date);
    const boundary = ga4EndDay(day.date, checkedAt, timeZone);
    const status = { future: "טרם התחיל", partial: "יום חלקי", closed: "", unknown: "אין אזור זמן" }[boundary];
    const visible = day.state === "visible" && boundary !== "future";
    const unavailable = day.state === "suppressed" ? "מוסתר" : "אין נתון";
    return {
      date: day.date, status, partial: boundary === "partial",
      users: visible ? day.counts.activeUsers : null,
      gaViews: visible ? day.counts.views.toLocaleString("he-IL") : unavailable,
      siteViews: site?.views?.toLocaleString("he-IL") ?? (site?.status === "suppressed" ? "מוסתר" : "אין נתון"),
      sitePartial: site?.partial, unavailable,
    };
  });
  const max = Math.max(1, ...rows.map(r => r.users ?? 0));
  return <>
    <h3>משתמשים פעילים בכל יום לפי Google</h3>
    <p className="growth-muted">אדם שביקר בשני ימים יכול להיספר בשניהם. לכן סכום הימים אינו מספר המשתמשים בתקופה. פסים מציינים יום חלקי, קו קצר מציין נתון חסר ונקודות מציינות נתון מוסתר.</p>
    <div className="growth-chart" role="group" dir="ltr" aria-label="משתמשים פעילים לפי תאריך בנכס Google">
      {rows.map(row => {
        const value = row.users === null ? row.unavailable : row.users.toLocaleString("he-IL");
        const label = [row.date, row.status, value].filter(Boolean).join(" · ");
        return <div key={row.date} title={label} data-partial={row.partial}>
          <span className="growth-chart-track" role="img" aria-label={label}>
            {row.users === null ? (row.unavailable === "מוסתר" ? "••" : "–") :
              row.users === 0 ? "0" : <i style={{ height: 100 * row.users / max + "%", alignSelf: "flex-end" }}/>}
          </span>
          <small>{row.date.slice(5)}</small>
        </div>;
      })}
    </div>
    <section id="ga4-closed-days" aria-labelledby="ga4-comparison-heading">
      <h3 id="ga4-comparison-heading">משתמשים פעילים וצפיות לפי ימי הנכס ב־GA4</h3>
      {comparison ? <>
        <p>התאריך האחרון שהסתיים בטווח שנבחר לפי שעון הנכס · <bdi style={{whiteSpace: "nowrap"}}>{comparison.date}</bdi></p>
        <ul>{comparison.comparisons.map(({ previousDate, offset, change, views, reason }) =>
          <li key={offset}>
            {offset === 1 ? "לעומת היום הקודם" : "לעומת אותו יום בשבוע הקודם"} (<bdi style={{whiteSpace: "nowrap"}}>{previousDate}</bdi>) ·{" "}
            {change && views ? <>
              <MetricDelta label="משתמשים פעילים" {...change} />
              <MetricDelta label="צפיות" {...views} />
            </> : reason === "outside" ? "תאריך ההשוואה מחוץ לטווח. אפשר להרחיב את טווח התאריכים."
              : reason === "suppressed" ? "ההשוואה מוסתרת לשמירה על הפרטיות" : "חסר נתון להשוואה"}
          </li>
        )}</ul>
        <p className="growth-muted">ההשוואה כוללת רק ימים שהסתיימו. משתמש אחד יכול לצפות בכמה דפים או לחזור לאותו דף. הצפיות אינן מספר הביקורים. נתוני Google האחרונים עוד עשויים להתעדכן. המספרים לבדם אינם מסבירים מה גרם לשינוי.</p>
      </> : <p>אין בטווח תאריך שאפשר לאשר שהסתיים לפי שעון הנכס.</p>}
    </section>
    <section aria-labelledby="paired-views-title" id="paired-views">
      <h3 id="paired-views-title">צפיות בימים מלאים עם שעות מדידה זהות</h3>
      {paired.included > 0 ? <>
        <p>תאריכים עם נתונים גלויים בשני הדוחות · <strong>{paired.included} מתוך {days.length}</strong></p>
        <p>צפיות לפי Google · <strong>{paired.google.toLocaleString("he-IL")}</strong>
          {" · "}צפיות באתר לאחר הסכמה · <strong>{paired.site.toLocaleString("he-IL")}</strong></p>
        <div id="view-differences">
          {paired.different === 0 ? <p>מספר הצפיות זהה בשני הדוחות בכל התאריכים שנכללו בהשוואה.</p> : <>
            <h4>באילו תאריכים נמדד הפער הגדול ביותר?</h4>
            <p>נמצא פער ב־{paired.different} מתוך {paired.included} תאריכים שנכללו בהשוואה.
              {paired.google === paired.site && " בסיכום התקופה הפערים מתקזזים."}
              {paired.different > paired.largest.length && " מוצגים שלושת הפערים הגדולים ביותר."}</p>
            <ol>
              {paired.largest.map(row => <li key={row.date}>
                <time dir="ltr" dateTime={row.date}>{row.date}</time>
                {" · "}Google מדדה <strong>{Math.abs(row.delta).toLocaleString("he-IL")} צפיות {row.delta > 0 ? "יותר" : "פחות"}</strong>
                {" "}ממדידת האתר ({row.google.toLocaleString("he-IL")} לעומת {row.site.toLocaleString("he-IL")}).
                <ComparisonHours date={row.date} timeZone={timeZone} />
              </li>)}
            </ol>
            <p className="growth-muted">כדי לבדוק את הפער, השוו תחילה את אזורי הזמן ואת הדפים הנכללים בכל דוח. באתר נמדדים רק דפים ציבוריים לאחר הסכמה. הפער לבדו אינו מעיד על תקלה.</p>
          </>}
        </div>
        <p className="growth-muted">אלו צפיות בדפים. ביקור אחד יכול לכלול כמה צפיות.
          ההשוואה כוללת רק ימים שהתחילו והסתיימו באותו רגע בשעון הנכס ובשעון UTC.
          ייתכנו עדכונים מאוחרים בדוח של Google.</p>
      </> : <p>אין ימים מלאים עם נתונים גלויים ושעות מדידה זהות בשני הדוחות.</p>}
      {paired.shifted > 0 && <>
        <p>ב־{paired.shifted} תאריכים שעות המדידה שונות. הוצאנו ימים אלה מחישוב הפערים.
          בטבלה למטה אפשר לראות את הנתונים של כל מקור בנפרד.</p>
        <ComparisonHours date={paired.example} timeZone={timeZone} />
      </>}
      {paired.unknown > 0 ? <p>לא ניתן לקבוע אילו ימים הסתיימו ללא אזור זמן תקין של הנכס.</p> :
        paired.open + paired.hidden + paired.missing > 0 && <p className="growth-muted">
          מחוץ להשוואה · ימים שטרם הסתיימו {paired.open} · נתונים מוסתרים {paired.hidden} · נתונים חסרים {paired.missing}
        </p>}
    </section>
    <details>
      <summary>השוואת צפיות יומית בין Google לאתר</summary>
      <p>התאריכים מוצגים זה לצד זה. גבולות היום והיקף המדידה עשויים להיות שונים. אין להסיק שהפרש בין העמודות מייצג ביקורים שאבדו.</p>
      <div className="growth-table" tabIndex={0} role="region" aria-label="מדידות יומיות">
        <table><thead><tr>
          <th scope="col">תאריך</th><th scope="col">פעילים ב־GA4</th>
          <th scope="col">צפיות ב־GA4</th><th scope="col">צפיות בהסכמה באתר (UTC)</th>
        </tr></thead>
        <tbody>{rows.map(r => <tr key={r.date}>
          <th scope="row"><bdi>{r.date}</bdi></th>
          <td>{r.users?.toLocaleString("he-IL") ?? r.unavailable}{r.status && <small> · {r.status}</small>}</td>
          <td>{r.gaViews}{r.partial && " · חלקי"}</td>
          <td>{r.siteViews}{r.sitePartial && " · חלקי"}</td>
        </tr>)}</tbody></table>
      </div>
    </details>
  </>;
}

function MetricDelta({ label, before, after, difference }: {
  label: string; before: number; after: number; difference: number;
}) {
  return <div>
    {label} · {before.toLocaleString("he-IL")} אז, {after.toLocaleString("he-IL")} בתאריך האחרון ·{" "}
    <strong>{difference === 0 ? "ללא שינוי" :
      Math.abs(difference).toLocaleString("he-IL") + (difference > 0 ? " יותר" : " פחות")}</strong>
  </div>;
}

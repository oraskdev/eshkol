import { ga4Comparison } from "@/lib/growth/ga4-comparison";
import { pairedViews } from "@/lib/growth/paired-views";
import { ga4EndDay, type GaDay } from "@/lib/growth/ga4";
import type { trafficDays } from "@/lib/growth/traffic-days";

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
      <h3 id="ga4-comparison-heading">איך השתנה מספר המשתמשים הפעילים?</h3>
      {comparison ? <>
        <p>התאריך האחרון שהסתיים בטווח שנבחר לפי שעון הנכס · <bdi style={{whiteSpace: "nowrap"}}>{comparison.date}</bdi></p>
        <ul>{comparison.comparisons.map(({ previousDate, offset, change, reason }) =>
          <li key={offset}>
            {offset === 1 ? "לעומת היום הקודם" : "לעומת אותו יום בשבוע הקודם"} (<bdi style={{whiteSpace: "nowrap"}}>{previousDate}</bdi>) ·{" "}
            {change ? <>
              {change.before.toLocaleString("he-IL")} אז, {change.after.toLocaleString("he-IL")} בתאריך האחרון ·{" "}
              <strong>{change.difference === 0 ? "ללא שינוי" :
                Math.abs(change.difference).toLocaleString("he-IL") + (change.difference > 0 ? " יותר" : " פחות")}</strong>
            </> : reason === "outside" ? "תאריך ההשוואה מחוץ לטווח. אפשר להרחיב את טווח התאריכים."
              : reason === "suppressed" ? "ההשוואה מוסתרת לשמירה על הפרטיות" : "חסר נתון להשוואה"}
          </li>
        )}</ul>
        <p className="growth-muted">ההשוואה כוללת רק ימים שהסתיימו. נתוני Google האחרונים עוד עשויים להתעדכן. המספרים לבדם אינם מסבירים מה גרם לשינוי.</p>
      </> : <p>אין בטווח תאריך שאפשר לאשר שהסתיים לפי שעון הנכס.</p>}
    </section>
    <section aria-labelledby="paired-views-title" id="paired-views">
      <h3 id="paired-views-title">צפיות בתאריכים שהסתיימו בשני הדוחות</h3>
      {paired.included > 0 ? <>
        <p>תאריכים עם נתונים גלויים בשני הדוחות · <strong>{paired.included} מתוך {days.length}</strong></p>
        <p>צפיות לפי Google · <strong>{paired.google.toLocaleString("he-IL")}</strong>
          {" · "}צפיות באתר לאחר הסכמה · <strong>{paired.site.toLocaleString("he-IL")}</strong></p>
        <p className="growth-muted">אלו צפיות בדפים. ביקור אחד יכול לכלול כמה צפיות.
          תאריכי Google נקבעים לפי שעון הנכס ותאריכי האתר לפי UTC. גם באותו תאריך שעות המדידה עשויות להיות שונות.
          ייתכנו עדכונים מאוחרים בדוח של Google.</p>
      </> : <p>אין תאריכים שהסתיימו עם נתונים גלויים בשני הדוחות.</p>}
      {paired.unknown > 0 ? <p>לא ניתן לקבוע אילו ימים הסתיימו ללא אזור זמן תקין של הנכס.</p> :
        paired.included < days.length && <p className="growth-muted">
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

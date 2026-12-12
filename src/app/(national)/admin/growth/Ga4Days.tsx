import { ga4EndDay, type GaDay } from "@/lib/growth/ga4";
import type { trafficDays } from "@/lib/growth/traffic-days";

export function Ga4Days({ days, local, checkedAt, timeZone }: {
  days: GaDay[];
  local: ReturnType<typeof trafficDays>["days"];
  checkedAt: string;
  timeZone?: string;
}) {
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

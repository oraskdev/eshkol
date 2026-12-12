import type { growthPeriod } from "@/lib/growth/period";
import { trafficDays } from "@/lib/growth/traffic-days";

const report = (day: string) => `/admin/growth?from=${day}&to=${day}#acquisition`;
const format = (value: number) => value.toLocaleString("he-IL");

export function TrafficTrend({ period, counts }: {
  period: ReturnType<typeof growthPeriod>;
  counts: Parameters<typeof trafficDays>[1];
}) {
  const { days, scale, peaks } = trafficDays(period, counts);
  const peak = peaks[0];
  return <>
    <p className="growth-muted">צפיות בהסכמה לפי ימי UTC. פסים אלכסוניים מסמנים יום שטרם הסתיים.
      יום ללא מדידה נשאר ריק. נתונים של פחות מחמישה מבקרים מוסתרים.</p>
    {peak && <p data-traffic-peak>
      שיא בין הימים המלאים המוצגים בלבד — {format(peak.views!)} צפיות
      {peaks.length > 1 && <> ב־{peaks.length} ימים</>}.{" "}
      <a href={report(peak.day)}>בדיקת מקורות הכניסה ב־<bdi style={{ whiteSpace: "nowrap" }}>{peak.day}</bdi> ←</a>
    </p>}
    <div className="growth-chart" dir="ltr" role="group" aria-label="צפיות יומיות. בחרו יום להצגת מקורות הכניסה">
      {days.map(d => {
        const value = d.views !== null ? format(d.views) + " צפיות" :
          d.status === "missing" ? "אין מדידה" : "נתון מוסתר";
        const label = d.day + (d.partial ? " · יום חלקי" : "") + " · " + value;
        return <div key={d.day} title={label} data-partial={d.partial}>
          {d.views !== null ?
            <a className="growth-chart-track" aria-label={label} href={report(d.day)}>
              <i style={{ height: 100 * d.views / scale + "%" }} />
            </a> :
            <span className="growth-chart-track" role="img" aria-label={label}>
              {d.status === "suppressed" ? "••" : "–"}
            </span>}
          <small>{d.day.slice(5)}</small>
        </div>;
      })}
    </div>
    <details><summary>טבלת הנתונים היומית</summary>
      <div className="growth-table"><table>
        <thead><tr><th>תאריך (UTC)</th><th>צפיות</th><th>מבקרים יומיים</th></tr></thead>
        <tbody>{days.map(d => <tr key={d.day}>
          <td><bdi>{d.day}</bdi>{d.partial && " · יום חלקי"}</td>
          {d.views === null || d.visitors === null
            ? <td colSpan={2}>{d.status === "missing" ? "אין מדידה" : "נתון מוסתר"}</td>
            : <><td><a href={report(d.day)}>{format(d.views)}</a></td><td>{format(d.visitors)}</td></>}
        </tr>)}</tbody>
      </table></div>
    </details>
  </>;
}

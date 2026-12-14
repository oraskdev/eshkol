import { reportSchedule, reportSummary } from "@/lib/growth/closed-reports";

const format = (n: number | null) => n === null ? "אין נתון" : n.toLocaleString("he-IL", { maximumFractionDigits: 6 });
const status = { complete: "נשמר", partial: "חלקי", invalid: "נתונים לא תקינים", missing: "טרם נמצא דוח" };

export function ReportHistory({ schedule, reports }: {
  schedule: ReturnType<typeof reportSchedule>;
  reports: NonNullable<Parameters<typeof reportSummary>[1]>[];
}) {
  const byKey = new Map(reports.map(r => [r.key, r]));
  return <div id="report-history">
    <p>שבעת הימים וארבעת השבועות האחרונים שהסתיימו לפי UTC, ללא תלות במסנן התאריכים. השמירה במערכת אינה אישור למסירה בדואר.</p>
    {schedule.map(({period, windows}) => {
      const rows = windows.map(w => reportSummary(w, byKey.get(w.key)));
      const complete = rows.filter(r => r.state === "complete").length;
      return <section key={period}>
        <h3>{period === "weekly" ? "שבועות, שני עד ראשון" : "ימים"} · {complete} מתוך {rows.length} דוחות מלאים</h3>
        {rows.map((r, i) => {
          if (!("collected" in r)) return <p key={r.label}><bdi dir="ltr">{r.label}</bdi> · {status[r.state]}</p>;
          const prior = rows[i+1];
          const delta = prior && "news" in prior && prior.news !== null && r.news !== null ? r.news - prior.news : null;
          return <details key={r.label} open={i === 0}>
            <summary><bdi dir="ltr">{r.label}</bdi> · {status[r.state]}</summary>
            <p>נאסף <bdi dir="ltr">{r.collected} UTC</bdi></p>
            <dl>
              <div><dt>ידיעות שפורסמו</dt><dd>{format(r.news)}</dd></div>
              <div><dt>כתבות מגזין</dt><dd>{format(r.magazine)}</dd></div>
              <div><dt>סבבי חדשות שהסתיימו</dt><dd>{format(r.cycles)}</dd></div>
              <div><dt>חיובי עריכה בדולר</dt><dd>{format(r.usd)}</dd></div>
            </dl>
            {delta !== null && <p>מספר הידיעות לעומת {period === "weekly" ? "השבוע" : "היום"} הקודם · {delta === 0 ? "ללא שינוי" : format(Math.abs(delta)) + (delta > 0 ? " יותר" : " פחות")}</p>}
          </details>;
        })}
      </section>;
    })}
  </div>;
}

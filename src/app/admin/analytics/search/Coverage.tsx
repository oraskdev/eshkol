import { SITE } from "@/lib/public-site";
import { formatHeDateTime } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { coverageReport } from "@/lib/seo/report";
import { DAILY_INSPECTIONS, SECTIONS, SECTION_LABEL, STATE_INFO, STATE_KEYS, type StateKey } from "@/lib/seo/autopilot";
import { runSeoCoverageAction } from "./actions";

// "כיסוי אינדקס ואוטופילוט": what the daily seo-coverage job found and did.

const fmt = (n: number) => Math.round(n).toLocaleString("he-IL");
const share = (part: number, whole: number) => (whole ? ((100 * part) / whole).toFixed(1) + "%" : "—");
const when = (d: Date | null | undefined) => (d ? formatHeDateTime(d) : "—");
const ACTION_LABEL: Record<string, string> = {
  inspect: "בדיקת כתובות",
  indexnow: "שליחה ל־IndexNow",
  "quota-stop": "עצירה במכסה",
  "inspect-paused": "השהיה",
  "inspect-error": "בדיקה נכשלה",
  "newly-indexed": "נכנס לאינדקס",
  "canonical-conflict": "התנגשות canonical",
  "sitemap-read": "קריאת מפת אתר",
  "run-failed": "הרצה נכשלה",
};

export async function CoverageSection({ configured, filter }: { configured: boolean; filter?: string }) {
  const state = filter && (STATE_KEYS as readonly string[]).includes(filter) ? (filter as StateKey) : undefined;
  const report = await coverageReport(state);
  const runNow = configured ? (
    <ActionForm action={runSeoCoverageAction} submit="הרצת האוטופילוט עכשיו" submitClass="btn3d btn-sky btn-sm self-start" className="flex flex-col gap-2">{null}</ActionForm>
  ) : null;
  const intro = (
    <p className="mb-3 text-sm text-ink/70">
      בכל יום נבדקות עד {fmt(DAILY_INSPECTIONS)} כתובות ממפת האתר בכלי בדיקת ה־URL של Google: קודם כתובות שלא נבדקו, אחר כך כתובות שלא באינדקס ובסוף כתובות באינדקס שלא נבדקו שבועיים.
      כתובות שעוד לא באינדקס נשלחות ל־IndexNow (פעם בשבוע לכל היותר) ומקושרות מדף הבית ומדפי המרכזים בבלוק „עוד דפים לגלות”.
    </p>
  );

  if (report.status === "empty")
    return (
      <Panel title="כיסוי אינדקס ואוטופילוט">
        {intro}
        <p className="text-ink/60">
          {configured
            ? "עדיין אין נתוני כיסוי. האוטופילוט ירוץ אוטומטית במחזור הבא של המערכת, או שאפשר להריץ עכשיו."
            : "Search Console לא מחובר, ולכן האוטופילוט לא פועל. אחרי ההגדרה הוא יתחיל לעבוד לבד."}
        </p>
        {runNow && <div className="mt-3">{runNow}</div>}
        <ActionLog log={report.log} />
      </Panel>
    );

  const { latest, trend, problems, problemTotal, problemCounts, conflicts, log } = report;
  const peak = Math.max(1, ...trend.map((d) => d.totalUrls));
  const states = STATE_KEYS.filter((k) => latest.byState[k]);
  return (
    <Panel title="כיסוי אינדקס ואוטופילוט">
      {intro}
      {!configured && <p className="mb-3 text-sm text-red-700">Search Console לא מחובר כרגע: מוצגים הנתונים האחרונים שנשמרו.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric emoji="🗺️" label="כתובות במפת האתר" value={fmt(latest.totalUrls)} hint={"צילום מצב " + latest.date} />
        <Metric emoji="🔍" label="נבדקו" value={fmt(latest.inspected)} hint={share(latest.inspected, latest.totalUrls) + " מהמפה"} />
        <Metric emoji="✅" label="באינדקס" value={fmt(latest.indexed)} hint={share(latest.indexed, latest.inspected) + " מהנבדקות"} />
        <Metric emoji="⏳" label="לא באינדקס" value={fmt(latest.inspected - latest.indexed)} hint="מתוך הכתובות שנבדקו" />
      </div>

      <h3 className="mt-5 mb-2 font-bold">לפי מצב ב־Google</h3>
      <div className="overflow-x-auto">
        <table className="table-admin">
          <thead><tr><th>מצב</th><th>כתובות</th><th>מה זה אומר</th></tr></thead>
          <tbody>
            {states.map((k) => (
              <tr key={k}>
                <td className="whitespace-nowrap font-semibold">{STATE_INFO[k].label}</td>
                <td>{fmt(latest.byState[k] ?? 0)}</td>
                <td>{STATE_INFO[k].explain}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-5 mb-2 font-bold">כיסוי לפי מדור</h3>
      <div className="overflow-x-auto">
        <table className="table-admin">
          <thead><tr><th>מדור</th><th>במפה</th><th>נבדקו</th><th>באינדקס</th><th>כיסוי (מהנבדקות)</th></tr></thead>
          <tbody>
            {SECTIONS.filter((s) => latest.bySection[s].total).map((s) => {
              const c = latest.bySection[s];
              return <tr key={s}><td>{SECTION_LABEL[s]}</td><td>{fmt(c.total)}</td><td>{fmt(c.inspected)}</td><td>{fmt(c.indexed)}</td><td>{share(c.indexed, c.inspected)}</td></tr>;
            })}
          </tbody>
        </table>
      </div>

      <h3 className="mt-5 mb-2 font-bold">מגמה ב־30 הימים האחרונים</h3>
      <div className="mb-2 flex flex-wrap gap-3 text-sm">
        <span className="flex items-center gap-1"><i className="inline-block size-3 rounded" style={{ background: "#14635b" }} />באינדקס</span>
        <span className="flex items-center gap-1"><i className="inline-block size-3 rounded" style={{ background: "#c8d7d3" }} />נבדקו ועוד לא באינדקס</span>
      </div>
      <div className="flex h-32 items-end gap-1" dir="ltr" role="img" aria-label="כתובות באינדקס ונבדקות לפי יום">
        {trend.map((d) => (
          <div key={d.date} className="flex h-full flex-1 flex-col justify-end" title={`${d.date} · באינדקס ${fmt(d.indexed)} · נבדקו ${fmt(d.inspected)} · במפה ${fmt(d.totalUrls)}`}>
            <div className="rounded-t" style={{ height: `${(100 * (d.inspected - d.indexed)) / peak}%`, background: "#c8d7d3" }} />
            <div style={{ height: `${(100 * d.indexed) / peak}%`, minHeight: d.indexed ? 2 : 0, background: "#14635b" }} />
            <span className="mt-1 text-center text-[0.55rem] text-ink/50">{d.date.slice(8)}/{d.date.slice(5, 7)}</span>
          </div>
        ))}
      </div>

      <h3 className="mt-5 mb-2 font-bold">כתובות שדורשות טיפול ({fmt(problemTotal)})</h3>
      <form method="get" className="mb-2 flex flex-wrap items-end gap-2">
        <label className="flex flex-col text-sm">
          סינון לפי מצב
          <select name="coverage" defaultValue={state ?? ""} className="field">
            <option value="">כל המצבים</option>
            {STATE_KEYS.filter((k) => problemCounts[k]).map((k) => <option key={k} value={k}>{STATE_INFO[k].label} ({fmt(problemCounts[k] ?? 0)})</option>)}
          </select>
        </label>
        <button type="submit" className="btn3d btn-ghost btn-sm">סינון</button>
      </form>
      {state && <p className="mb-2 text-sm"><b>{STATE_INFO[state].label}:</b> {STATE_INFO[state].explain} <b>מה לעשות:</b> {STATE_INFO[state].hint}</p>}
      {problems.length ? (
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>עמוד</th><th>מצב</th><th>הסבר ותיקון</th><th>נבדק</th><th>נסרק</th><th>IndexNow</th></tr></thead>
            <tbody>
              {problems.map((p) => (
                <tr key={p.url}>
                  <td dir="ltr" className="break-all"><a href={SITE + p.path} target="_blank" rel="noopener">{p.path}</a></td>
                  <td className="whitespace-nowrap">{STATE_INFO[p.state].label}{p.coverage && <div className="text-xs text-ink/50" dir="ltr">{p.coverage}</div>}</td>
                  <td>{STATE_INFO[p.state].hint}</td>
                  <td>{when(p.inspectedAt)}</td>
                  <td>{when(p.lastCrawlAt)}</td>
                  <td>{when(p.lastIndexnowAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {problemTotal > problems.length && <p className="mt-1 text-sm text-ink/60">מוצגות {fmt(problems.length)} הראשונות מתוך {fmt(problemTotal)}.</p>}
        </div>
      ) : (
        <p className="text-ink/60">אין כתובות במצב הזה.</p>
      )}

      <h3 className="mt-5 mb-2 font-bold">התנגשויות canonical ({fmt(conflicts.length)})</h3>
      <p className="mb-2 text-sm text-ink/70">דיווח בלבד: Google בחרה כתובת קנונית שונה מזו שהעמוד מצהיר עליה. התיקון ידני.</p>
      {conflicts.length ? (
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>עמוד</th><th>canonical מוצהר</th><th>canonical של Google</th><th>מה לעשות</th></tr></thead>
            <tbody>
              {conflicts.map((c) => (
                <tr key={c.url}>
                  <td dir="ltr" className="break-all"><a href={c.url} target="_blank" rel="noopener">{c.path}</a></td>
                  <td dir="ltr" className="break-all">{c.userCanonical}</td>
                  <td dir="ltr" className="break-all">{c.googleCanonical}</td>
                  <td>{c.hint}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-ink/60">לא נמצאו התנגשויות.</p>
      )}

      {runNow && <div className="mt-4">{runNow}</div>}
      <ActionLog log={log} />
    </Panel>
  );
}

function ActionLog({ log }: { log: { id: string; at: Date; action: string; url: string | null; detail: string; ok: boolean }[] }) {
  return (
    <>
      <h3 className="mt-5 mb-2 font-bold">50 הפעולות האחרונות של האוטופילוט</h3>
      {log.length ? (
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>מתי</th><th>פעולה</th><th>כתובת</th><th>פירוט</th><th>תוצאה</th></tr></thead>
            <tbody>
              {log.map((l) => (
                <tr key={l.id}>
                  <td className="whitespace-nowrap">{when(l.at)}</td>
                  <td className="whitespace-nowrap">{ACTION_LABEL[l.action] ?? l.action}</td>
                  <td dir="ltr" className="break-all">{l.url && URL.canParse(l.url) ? new URL(l.url).pathname : "—"}</td>
                  <td dir="auto">{l.detail}</td>
                  <td>{l.ok ? "✓" : "✗"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-ink/60">עדיין לא בוצעו פעולות.</p>
      )}
    </>
  );
}

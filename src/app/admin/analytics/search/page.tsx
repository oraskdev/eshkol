import { PageCtr } from "./PageCtr";
import Link from "next/link";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { SITE, allPublicPaths } from "@/lib/public-site";
import { sitemapGroup } from "@/lib/editorial/feeds";
import { collectSearchRows, keywordInventory } from "@/lib/editorial/search-console";
import { getGscData, inspectPublicPath, summarizeGsc, type TableRow, type Totals } from "@/lib/gsc/report";
import { searchValue, searchMetric } from "@/lib/gsc/metric";
import { KIND_LABEL } from "@/lib/gsc/opportunities";
import { formatHeDateTime } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { refreshGscAction, resubmitSitemapsAction } from "./actions";
import { CoverageSection } from "./Coverage";

export const dynamic = "force-dynamic";
export const metadata = { title: "ביצועים בחיפוש", robots: { index: false, follow: false } };

const fmt = (n: number) => Math.round(n).toLocaleString("he-IL");
const pct = (v: number) => (100 * v).toFixed(2) + "%";
const when = (value?: string | number) => {
  const d = value === undefined ? null : new Date(value);
  return d && Number.isFinite(+d) ? formatHeDateTime(d) : "—";
};
function SearchTable({ rows, label, pages = false }: { rows: TableRow[]; label: string; pages?: boolean }) {
  if (!rows.length) return <p className="text-ink/60">אין עדיין נתונים זמינים בטווח הזה.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="table-admin">
        <thead><tr><th>{label}</th><th>קליקים</th><th>חשיפות</th><th>CTR</th><th>מיקום ממוצע</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td dir="auto" className="break-all">{pages ? <a href={SITE + r.name} target="_blank" rel="noopener">{r.name}</a> : r.name}</td>
              <td>{fmt(r.clicks)}</td><td>{fmt(r.impressions)}</td><td>{searchValue("ctr", r)}</td><td>{searchValue("position", r)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Kpis({ current, previous }: { current: Totals | null; previous: Totals | null }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Metric emoji="🖱️" label="קליקים" {...searchMetric("clicks", current, previous)} />
      <Metric emoji="👀" label="חשיפות" {...searchMetric("impressions", current, previous)} />
      <Metric emoji="🎯" label="CTR" {...searchMetric("ctr", current, previous)} />
      <Metric emoji="📍" label="מיקום ממוצע" {...searchMetric("position", current, previous)} />
    </div>
  );
}

function Trend({ daily }: { daily: (Totals & { date: string })[] }) {
  if (!daily.length) return <p className="text-ink/60">אין נתונים יומיים בטווח.</p>;
  const peakClicks = Math.max(1, ...daily.map((d) => d.clicks));
  const peakImpressions = Math.max(1, ...daily.map((d) => d.impressions));
  return (
    <>
      <div className="mb-2 flex flex-wrap gap-3 text-sm">
        <span className="flex items-center gap-1"><i className="inline-block size-3 rounded" style={{ background: "#7c3aed" }} />קליקים</span>
        <span className="flex items-center gap-1"><i className="inline-block size-3 rounded" style={{ background: "#35b8ff" }} />חשיפות (בקנה מידה נפרד)</span>
      </div>
      <div className="flex h-40 items-end gap-1" dir="ltr" role="img" aria-label="קליקים וחשיפות יומיים מ־Google">
        {daily.map((d) => (
          <div key={d.date} className="flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end gap-px">
              <div title={`${d.date} · קליקים ${fmt(d.clicks)}`} className="flex-1 rounded-t" style={{ height: `${(100 * d.clicks) / peakClicks}%`, minHeight: d.clicks ? 2 : 0, background: "#7c3aed" }} />
              <div title={`${d.date} · חשיפות ${fmt(d.impressions)}`} className="flex-1 rounded-t" style={{ height: `${(100 * d.impressions) / peakImpressions}%`, minHeight: d.impressions ? 2 : 0, background: "#35b8ff" }} />
            </div>
            <span className="mt-1 text-center text-[0.55rem] text-ink/50">{d.date.slice(8)}/{d.date.slice(5, 7)}</span>
          </div>
        ))}
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-grape-700">טבלה יומית</summary>
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>תאריך</th><th>קליקים</th><th>חשיפות</th><th>CTR</th><th>מיקום</th></tr></thead>
            <tbody>{[...daily].reverse().map((d) => <tr key={d.date}><td dir="ltr">{d.date}</td><td>{fmt(d.clicks)}</td><td>{fmt(d.impressions)}</td><td>{searchValue("ctr", d)}</td><td>{searchValue("position", d)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}

const RefreshButton = () => <ActionForm action={refreshGscAction} submit="רענון נתונים מ־Google" submitClass="btn3d btn-ghost btn-sm self-start" className="flex flex-col gap-2">{null}</ActionForm>;

export default async function Page({ searchParams }: { searchParams: Promise<{ inspect?: string; coverage?: string }> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) return <p>הדוח זמין למנהל הראשי בלבד.</p>;
  const published = await prisma.publication.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { slug: true, channel: true },
  });
  const paths = new Set([...allPublicPaths(), ...published.map((v) => "/" + v.channel + "/" + v.slug)]);
  const { inspect, coverage } = await searchParams;
  const data = await getGscData();
  const coverageSection = <CoverageSection configured={data.status !== "unconfigured" && data.status !== "invalid"} filter={coverage} />;
  const header = (
    <>
      <h1 className="text-3xl font-bold text-grape-800">🔎 Google Search Console</h1>
      <p><Link prefetch={false} href="/admin/growth#google-period">נתונים עדכניים לפי טווח לבחירה, כולל נתונים ראשוניים ←</Link></p>
    </>
  );
  if (data.status === "unconfigured" || data.status === "invalid")
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Panel title={data.status === "unconfigured" ? "Search Console עדיין לא מחובר" : "הגדרת Search Console אינה תקינה"}>
          <p>
            {data.status === "unconfigured"
              ? "כדי להציג נתוני חיפוש אמיתיים יש להגדיר בסביבת השרת את GSC_SERVICE_ACCOUNT_JSON (מפתח חשבון שירות של Google, JSON או base64) ולהוסיף את חשבון השירות כמשתמש בנכס ב־Search Console."
              : "ערך GSC_SERVICE_ACCOUNT_JSON אינו מפתח חשבון שירות תקין, או ש־GSC_SITE_URL אינו נכס של האתר הזה. בדקו את ההגדרות בסביבת השרת."}
          </p>
          <p className="mt-2 text-sm text-ink/60">האתר ממשיך לפעול כרגיל; הדוח יופיע אוטומטית אחרי ההגדרה.</p>
        </Panel>
        {coverageSection}
      </div>
    );
  if (data.status === "error")
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Panel title="לא התקבלו נתונים מ־Google">
          <p dir="auto">{data.message}</p>
          <p className="mt-2 text-sm text-ink/60">ניסיון אחרון: {when(data.fetchedAt)}. ננסה שוב אוטומטית בעוד כמה דקות. בדקו שלחשבון השירות יש הרשאה לנכס.</p>
          <div className="mt-3"><RefreshButton /></div>
        </Panel>
        {coverageSection}
      </div>
    );

  const view = summarizeGsc(data, paths);
  const opportunityCoverage = view.opportunityCoverage;
  const mapTotals = collectSearchRows(data.pages, "pages", paths, new Map(), sitemapGroup).totals.sort((a, b) => b.clicks - a.clicks);
  const multiple = collectSearchRows(data.pageQuery, "queries", paths, await keywordInventory(), sitemapGroup).multiple;
  const inspection = inspect && paths.has(inspect) ? await inspectPublicPath(inspect) : null;
  const sitemaps = data.sitemaps.filter((s) => s.path.startsWith(SITE + "/"));

  return (
    <div className="flex flex-col gap-4">
      {header}
      <p className="text-sm text-ink/70">
        נכס <bdi dir="ltr">{data.siteUrl}</bdi> · 28 ימים: {data.windows.current.start} עד {data.windows.current.end} לעומת {data.windows.previous.start} עד {data.windows.previous.end} (הנתונים של Google מתעכבים ב־2–3 ימים) · עודכן לאחרונה {when(data.fetchedAt)}
      </p>
      <p>חיפוש באינטרנט (Web) · נתונים סופיים לפי שעון החוף המערבי בארה״ב. <Link prefetch={false} href={"/admin/growth?from="+data.windows.current.start+"&to="+data.windows.current.end+"#google-period"}>השוואה ל־GA4 באותם תאריכים ←</Link></p>
      <Kpis current={data.totals ? view.current : null} previous={data.previousTotals ? view.previous : null} />

      {coverageSection}

      <Panel title="מגמה יומית">
        <Trend daily={view.daily} />
      </Panel>

      <PageCtr report={view.pageCtr} />

      <Panel title="הזדמנויות לשיפור בתוצאות החיפוש">
        <p className="mb-3 text-sm text-ink/70">
          הקליקים והחשיפות נמדדו ב־Google. תוספת הקליקים המשוערת ל־28 יום מבוססת על מודל השוואה ומשמשת לתעדוף בלבד.
        </p>
        <div className="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-ink" data-search-coverage="">
          <p>שורות עם מיקום מדווח מתוך צמדי עמוד וביטוי שהתקבלו{" "}
            <bdi>{fmt(opportunityCoverage.queryPageRows - opportunityCoverage.unrankedRows)} מתוך {fmt(opportunityCoverage.queryPageRows)}</bdi>
          </p>
          <p>עמודים שאפשר להשוות מתוך העמודים שהתקבלו בתקופה הקודמת{" "}
            <bdi>{fmt(opportunityCoverage.previousPages - opportunityCoverage.unmatchedPages)} מתוך {fmt(opportunityCoverage.previousPages)}</bdi>
          </p>
          {opportunityCoverage.unrankedRows > 0 && <p>שורות בלי מיקום הושמטו מהמלצות המבוססות על דירוג.</p>}
          {opportunityCoverage.unmatchedPages > 0 && <p>עמוד שחסר בדוח הנוכחי הושמט מהשוואת הירידות. ייתכן שגוגל החזירה רק חלק מהעמודים.</p>}
        </div>
        {view.opportunities.length ? (
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead><tr><th>סוג</th><th>עמוד</th><th>ביטוי</th><th>מה נמדד</th><th>פעולה מומלצת</th><th>רווח משוער</th></tr></thead>
              <tbody>
                {view.opportunities.map((o) => (
                  <tr key={o.kind + o.page + (o.query ?? "")}>
                    <td className="whitespace-nowrap font-semibold">{KIND_LABEL[o.kind]}</td>
                    <td dir="auto" className="break-all">
                      <a href={SITE + o.page} target="_blank" rel="noopener">{o.page}</a>
                      {o.pages && o.pages.length > 1 && <div className="text-xs text-ink/60">גם: {o.pages.filter((p) => p !== o.page).join(" · ")}</div>}
                    </td>
                    <td dir="auto">{o.query ?? "—"}</td>
                    <td>{o.metric}</td>
                    <td>{o.action}</td>
                    <td>{fmt(o.gain)}+</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-ink/60">אין המלצות שעוברות את הסף על סמך השורות הזמינות.</p>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="ביטויי חיפוש מובילים"><SearchTable rows={view.topQueries} label="ביטוי" /></Panel>
        <Panel title="עמודים מובילים"><SearchTable rows={view.topPages} label="עמוד" pages /></Panel>
      </div>

      <Panel title="מפות אתר ב־Search Console">
        {data.sitemapError && <p className="mb-2 text-sm text-red-700" dir="auto">{data.sitemapError}</p>}
        {sitemaps.length ? (
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead><tr><th>מפה</th><th>נשלחה לאחרונה</th><th>נקראה לאחרונה</th><th>שגיאות</th><th>אזהרות</th><th>כתובות שנשלחו</th></tr></thead>
              <tbody>
                {sitemaps.map((s) => (
                  <tr key={s.path}>
                    <td dir="ltr" className="break-all">{s.path}{s.isSitemapsIndex ? " (אינדקס)" : ""}{s.isPending ? " · בעיבוד" : ""}</td>
                    <td>{when(s.lastSubmitted)}</td>
                    <td>{when(s.lastDownloaded)}</td>
                    <td>{s.errors ?? "0"}</td>
                    <td>{s.warnings ?? "0"}</td>
                    <td>{fmt((s.contents ?? []).reduce((n, c) => n + (Number(c.submitted) || 0), 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !data.sitemapError && <p className="text-ink/60">Google עדיין לא מדווחת על מפות אתר לנכס.</p>
        )}
        <p className="my-3 text-sm text-ink/70">מפת האתר נשלחת מחדש אוטומטית פעם ביום. אפשר גם לשלוח עכשיו:</p>
        <div className="flex flex-wrap gap-3">
          <ActionForm action={resubmitSitemapsAction} submit="שליחת מפות האתר מחדש" submitClass="btn3d btn-sky btn-sm self-start" className="flex flex-col gap-2">{null}</ActionForm>
          <RefreshButton />
        </div>
      </Panel>

      <Panel title="ביצועים לפי מפת אתר">
        {mapTotals.length ? (
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead><tr><th>מפה</th><th>קליקים</th><th>חשיפות</th><th>CTR</th><th>מיקום ממוצע</th></tr></thead>
              <tbody>{mapTotals.map((m) => <tr key={m.path}><td>{m.path}</td><td>{fmt(m.clicks)}</td><td>{fmt(m.impressions)}</td><td>{m.impressions > 0 ? pct(m.clicks / m.impressions) : "—"}</td><td>{m.impressions > 0 && m.positionSum >= m.impressions ? (m.positionSum / m.impressions).toFixed(1) : "—"}</td></tr>)}</tbody>
            </table>
          </div>
        ) : <p className="text-ink/60">אין נתונים בטווח.</p>}
      </Panel>

      {multiple.length > 0 && (
        <Panel title="ביטויי מחקר שמופיעים במספר עמודים">
          <ul className="list-disc ps-5 text-sm">
            {multiple.map((m) => <li key={m.keyword}>{m.keyword} · {m.paths.map(([p, c]) => p + " (" + fmt(c) + ")").join(" · ")}</li>)}
          </ul>
        </Panel>
      )}

      <Panel title="בדיקת אינדוקס של עמוד">
        <form method="get" className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col text-sm">
            כתובת יחסית שפורסמה
            <input name="inspect" dir="ltr" required placeholder="/learn/median" maxLength={250} defaultValue={inspect ?? ""} className="field" />
          </label>
          <button type="submit" className="btn3d btn-ghost btn-sm">בדיקה ב־Google</button>
        </form>
        {inspection && ("error" in inspection
          ? <p className="mt-2" dir="auto">{inspection.error}</p>
          : <p className="mt-2"><bdi>{inspect}</bdi> · {inspection.verdict} · {inspection.coverage || "—"} · סריקה אחרונה {when(inspection.lastCrawl)}</p>)}
        {inspect && !paths.has(inspect) && <p className="mt-2">הכתובת אינה מופיעה במלאי הציבורי.</p>}
      </Panel>
    </div>
  );
}

import { gscWindows, searchDay } from "@/lib/gsc/calendar";
import { GoogleFailure } from "./GoogleFailure";
import Link from "next/link";
import { unstable_cache } from "next/cache";
import { GscError, searchPropertyTotals } from "@/lib/gsc/client";
import { gscConfig } from "@/lib/gsc/config";
import { ga4EndDay } from "@/lib/growth/ga4";
import { ga4Report } from "./AnalyticsComparison";

const searchReport = unstable_cache(async (first: string, last: string, site: string) => {
  const config = gscConfig();
  const checkedAt = new Date().toISOString();
  if (config.status !== "ok" || config.siteUrl !== site)
    return { checkedAt, error: "יש לבדוק את הגדרת הנכס וחשבון השירות." };
  try {
    const totals = await searchPropertyTotals(config, first, last);
    return totals ? { checkedAt, totals } : { checkedAt, error: "לא התקבל סיכום לנכס בטווח הזה." };
  } catch (e) {
    return { checkedAt, failure: e instanceof GscError && e.failure ? e.failure : { state: "unavailable" as const } };
  }
}, ["national-web-search-period-v2"], { revalidate: 300 });

function Reading({ label, value }: { label: string; value: number | null }) {
  return <div><dt>{label}</dt><dd>{value === null ? "—" : value.toLocaleString("he-IL")}</dd></div>;
}

function Checked({ at }: { at: string }) {
  return <small>נבדק ב־<time dir="ltr" dateTime={at}>{at.slice(0,16).replace("T"," ")} UTC</time></small>;
}

// Rendered only after the national admin guard. No search terms or raw
// responses enter the overview. Each provider can fail independently.
export async function GoogleOverview({ first, last }: { first: string; last: string }) {
  const property = process.env.GA4_PROPERTY_ID?.trim() ?? "";
  const config = gscConfig();
  const site = config.status === "ok" ? config.siteUrl : "";
  const [{ report, checkedAt }, search] = await Promise.all([
    ga4Report(first, last, property), searchReport(first, last, site),
  ]);
  const checked = Date.parse(search.checkedAt);
  const { current } = gscWindows();
  const aligned = first === current.start && last === current.end;
  return <section className="growth-panel google-summary" aria-labelledby="google-period">
    <h2 id="google-period">נתוני Google לטווח שנבחר · <bdi dir="ltr"><time>{first}</time> – <time>{last}</time></bdi></h2>
    <div className="growth-grid">
      <div>
        <h3>Google Analytics 4{/^\d+$/.test(property) && <> · נכס <bdi>{property}</bdi></>}</h3>
        {report.state === "ok" ? <>
          {report.totals ? <dl>
            <Reading label="ביקורים (Sessions)" value={report.totals.sessions} />
            <Reading label="משתמשים פעילים" value={report.totals.activeUsers} />
            <Reading label="צפיות" value={report.totals.views} />
          </dl> : <p>סיכום הטווח מוסתר לשמירה על פרטיות.</p>}
          <p>לפי שעון הנכס · <bdi>{report.timeZone || "אזור הזמן חסר"}</bdi></p>
          {ga4EndDay(last, checkedAt, report.timeZone) !== "closed" && <p>ייתכן שהיום האחרון חלקי.</p>}
          {(report.thresholded || report.sampled) && <p>הדוח כפוף לסף פרטיות או לדגימה של Google.</p>}
        </> : <GoogleFailure product="ga4" failure={report} />}
        <Checked at={checkedAt} />
        <a href="#ga4-heading">פירוט יומי ובדיקת החיבור</a>
      </div>
      <div>
        <h3>Google Search Console</h3>
        {search.totals ? <dl>
          <Reading label="חשיפות בחיפוש" value={search.totals.impressions} />
          <Reading label="קליקים בחיפוש" value={search.totals.clicks} />
        </dl> : search.failure ? <GoogleFailure product="search" failure={search.failure} /> : <p role="status">{search.error}</p>}
        <p>חיפוש באינטרנט (Web) · שעון החוף המערבי בארה״ב{site && <> · <bdi dir="ltr">{site}</bdi></>}</p>
        <p>הסיכום לנכס כולל נתונים ראשוניים. ייתכן שחסרים ימים אחרונים.</p>
        {last >= searchDay(checked) && <p>בזמן הבדיקה היום האחרון בטווח טרם הסתיים לפי שעון החיפוש.</p>}
        <Checked at={search.checkedAt} />
        <p>הדוח המפורט מציג נתונים סופיים לתאריכים <bdi dir="ltr">{current.start} – {current.end}</bdi>.</p>
        {!aligned && <p><Link prefetch={false} href={"/admin/growth?from="+current.start+"&to="+current.end+"#google-period"}>התאמת הטווח לדוח המפורט</Link></p>}
        <Link prefetch={false} href="/admin/analytics/search">לדוח המפורט ולבדיקת ימים חסרים</Link>
      </div>
    </div>
    <p className="growth-muted">ביקור יכול לכלול כמה צפיות. חשיפה היא הופעה בתוצאות החיפוש. מקף מציין נתון חסר או מוסתר.</p>
  </section>;
}

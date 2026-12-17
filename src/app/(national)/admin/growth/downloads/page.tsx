import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { growthPeriod, type GrowthSelection } from "@/lib/growth/period";
import { israelTime } from "@/lib/growth/accounts-filter";
import { channelLabel } from "@/lib/growth/joiners";
import { labels, type Action } from "@/lib/learning/catalog";
import { maskEmail, METHOD_HE } from "@/lib/learning/signup-attribution";
import { downloadReport, ITEM_TYPE_HE, parseDownloadQuery, RECENT_PAGE_SIZE, type DownloadQuery, type ItemInfo, type Tally } from "@/lib/growth/downloads";
import "../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "מה הורד ועל ידי מי | מרכז הצמיחה", robots: { index: false, follow: false } };

const fmt = (n: number) => n.toLocaleString("he-IL");
const UNKNOWN = "לא נשמר";

function Item({ item }: { item: ItemInfo }) {
  return item.href
    ? <Link prefetch={false} href={item.href}>{item.title}</Link>
    : <span dir="auto">{item.title}</span>;
}

function Breakdown({ title, rows, note }: { title: string; rows: Tally[]; note?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.downloads));
  return (
    <section className="growth-panel">
      <h2>{title}</h2>
      {rows.length ? (
        <ul className="growth-bars">{rows.map((r) => (
          <li key={r.name}><div><span dir="auto">{r.name}</span><b>{fmt(r.downloads)} · {fmt(r.accounts)} חשבונות</b></div><div className="growth-bar"><i style={{ width: (100 * r.downloads) / max + "%" }} /></div></li>
        ))}</ul>
      ) : <p className="growth-muted">אין הורדות בטווח שנבחר.</p>}
      {note && <p className="growth-muted">{note}</p>}
    </section>
  );
}

/**
 * Super-admin drill-down for the "download events" card: what was downloaded and by which
 * public learning accounts. Accounts are shown with a masked e-mail (as in the account list);
 * the full address is only on the audited account page. No secret or identifier column is loaded.
 */
export default async function DownloadsReport({ searchParams }: { searchParams: Promise<GrowthSelection & DownloadQuery> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const sp = await searchParams;
  const period = growthPeriod({ d: sp.d, from: sp.from, to: sp.to });
  const f = parseDownloadQuery(sp);
  const r = await downloadReport(period, f);
  const qs = (patch: Record<string, string> = {}) => {
    const p = new URLSearchParams(period.query);
    if (f.qa === "exclude") p.set("qa", "exclude");
    for (const [k, v] of Object.entries(patch)) v ? p.set(k, v) : p.delete(k);
    return p.toString();
  };
  const accountHref = (id: string) => `/admin/growth/accounts/${id}?back=${encodeURIComponent("scope=period&" + period.query)}`;
  const ranges: [string, string][] = [["1", "היום"], ["7", "7 ימים"], ["30", "30 יום"], ["90", "90 יום"], ["365", "שנה"]];

  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div>
          <span className="growth-kicker">מרכז הצמיחה · אירועי הורדה</span>
          <h1>מה הורד ועל ידי מי</h1>
          <p>בקשות הורדה בין {period.first} ל־{period.last} (ימי UTC, כמו בכרטיס ״אירועי הורדה״){f.qa === "exclude" ? " · ללא חשבונות שסומנו כבדיקה" : ""}.</p>
        </div>
        <Link prefetch={false} className="growth-export" href={"/admin/growth?" + period.query}>→ חזרה למרכז הצמיחה</Link>
      </header>

      <p className="growth-muted" role="note">
        ההורדות של מבקרים שלא נכנסו לחשבון אינן נרשמות, ולכן הדוח כולל חשבונות מחוברים בלבד.
        אירוע הורדה הוא בקשה לקובץ, לא הוכחה שהקובץ נשמר במכשיר.
        פורמט הקובץ שנבחר (PDF, תמונה, מצגת וכדומה) אינו נשמר באירוע ולכן אינו מוצג.
      </p>

      <nav className="growth-ranges" aria-label="טווח הדוח">
        {ranges.map(([d, name]) => <Link prefetch={false} key={d} aria-current={period.label === d ? "page" : undefined} href={"/admin/growth/downloads?d=" + d + (f.qa === "exclude" ? "&qa=exclude" : "")}>{name}</Link>)}
        <Link prefetch={false} href={"/admin/growth/downloads?" + new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(period.query)), ...(f.qa === "exclude" ? {} : { qa: "exclude" }) })}>
          {f.qa === "exclude" ? "לכלול חשבונות בדיקה" : "להסתיר חשבונות בדיקה"}
        </Link>
      </nav>

      <div className="growth-metrics" aria-label="סיכום">
        <div className="growth-metric"><span>אירועי הורדה</span><strong>{fmt(r.total)}</strong><small>בקשות שנרשמו בטווח</small></div>
        <div className="growth-metric"><span>פריטים שונים</span><strong>{fmt(r.distinctItems)}</strong><small>דפים ומשאבים שהתבקשו לפחות פעם אחת</small></div>
        <div className="growth-metric"><span>חשבונות שהורידו</span><strong>{fmt(r.distinctAccounts)}</strong><small>{r.distinctAccounts ? (r.total / r.distinctAccounts).toFixed(1) + " הורדות לחשבון בממוצע" : "—"}</small></div>
      </div>

      <div className="growth-grid">
        <Breakdown title="לפי סוג פריט" rows={r.byType} />
        <Breakdown title="לפי קהל" rows={r.byPersona} note="הקהל הוא הבחירה העצמית שנשמרה בחשבון; ״לא נבחר״ כשלא נבחר קהל." />
      </div>

      <section className="growth-panel">
        <h2>הפריטים המורדים ביותר</h2>
        {r.topItems.length ? (
          <div className="growth-table"><table>
            <thead><tr><th>פריט</th><th>סוג</th><th>שכבה</th><th>הורדות</th><th>חשבונות שונים</th></tr></thead>
            <tbody>{r.topItems.map((i) => (
              <tr key={i.slug}><td><Item item={i} /><small className="growth-path" dir="ltr">{i.slug}</small></td><td>{ITEM_TYPE_HE[i.type]}</td><td>{i.band ?? "—"}</td><td>{fmt(i.downloads)}</td><td>{fmt(i.accounts)}</td></tr>
            ))}</tbody>
          </table></div>
        ) : <p className="growth-muted">אין הורדות בטווח שנבחר.</p>}
        {r.distinctItems > r.topItems.length && <p className="growth-muted">מוצגים {fmt(r.topItems.length)} הפריטים המובילים מתוך {fmt(r.distinctItems)}.</p>}
      </section>

      <section className="growth-panel">
        <h2>מי הוריד</h2>
        {r.accounts.length ? (
          <div className="growth-table growth-accounts"><table>
            <thead><tr><th>חשבון (אימייל מוסתר)</th><th>קהל</th><th>נוצר</th><th>שיטת הרשמה</th><th>מקור ראשון</th><th>פעולה שהובילה להרשמה</th><th>הורדות</th><th>פריטים אחרונים</th><th></th></tr></thead>
            <tbody>{r.accounts.map((a) => (
              <tr key={a.id}>
                <td data-label="חשבון" dir="ltr">{maskEmail(a.email)}{a.qaSynthetic && <span className="growth-tag">בדיקה</span>}</td>
                <td data-label="קהל">{a.persona ?? "לא נבחר"}</td>
                <td data-label="נוצר">{israelTime(a.createdAt)}</td>
                <td data-label="שיטת הרשמה">{a.signupMethod ? METHOD_HE[a.signupMethod] ?? a.signupMethod : UNKNOWN}</td>
                <td data-label="מקור ראשון">{a.signupChannel ? [channelLabel(a.signupChannel), a.signupSource, a.signupLanding].filter(Boolean).join(" · ") : "לא ידוע"}</td>
                <td data-label="פעולה">{a.signupAction ? labels[a.signupAction as Action] ?? a.signupAction : "לא ידוע"}</td>
                <td data-label="הורדות">{fmt(a.downloads)} · {fmt(a.items)} פריטים{a.lastAt ? <small className="growth-path">אחרונה {israelTime(a.lastAt)}</small> : null}</td>
                <td data-label="אחרונים"><ul className="growth-plain">{a.recentItems.map((i) => <li key={i.slug}><Item item={i} /></li>)}</ul></td>
                <td><Link prefetch={false} className="growth-row-link" href={accountHref(a.id)}>פרטים ←</Link></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="growth-muted">אין הורדות בטווח שנבחר.</p>}
        <p className="growth-muted">
          {r.distinctAccounts > r.accounts.length ? `מוצגים ${fmt(r.accounts.length)} החשבונות עם הכי הרבה הורדות מתוך ${fmt(r.distinctAccounts)}. ` : ""}
          שיטת ההרשמה והפעולה שהובילה להרשמה נשמרות מ-5 בדצמבר 2026; המקור הראשון נשמר מ-8 בדצמבר 2026 ורק למבקרים שאישרו מדידה. אחרת מוצג ״{UNKNOWN}״ / ״לא ידוע״ ללא ניחוש.
          הכתובת המלאה מוצגת רק בדף הפרטים ונרשמת ביומן.
        </p>
      </section>

      <section className="growth-panel" aria-live="polite">
        <h2>הורדות אחרונות · עמוד {fmt(f.page)} מתוך {fmt(r.pages)}</h2>
        {r.recent.length ? (
          <div className="growth-table"><table>
            <thead><tr><th>מתי (שעון ישראל)</th><th>פריט</th><th>סוג</th><th>חשבון</th></tr></thead>
            <tbody>{r.recent.map((e, i) => (
              <tr key={i}>
                <td>{israelTime(e.at)}</td>
                <td><Item item={e.item} /></td>
                <td>{ITEM_TYPE_HE[e.item.type]}</td>
                <td dir="ltr">{e.account ? <Link prefetch={false} href={accountHref(e.account.id)}>{maskEmail(e.account.email)}</Link> : "—"}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="growth-muted">אין הורדות בעמוד זה.</p>}
        {r.pages > 1 && (
          <nav className="growth-ranges" aria-label="עמודים">
            {f.page > 1 && <Link prefetch={false} href={"/admin/growth/downloads?" + qs({ page: f.page > 2 ? String(f.page - 1) : "" })}>→ הקודם</Link>}
            {f.page < r.pages && <Link prefetch={false} href={"/admin/growth/downloads?" + qs({ page: String(f.page + 1) })}>הבא ←</Link>}
          </nav>
        )}
        <p className="growth-muted">{fmt(RECENT_PAGE_SIZE)} הורדות בעמוד, מהחדשה לישנה.</p>
      </section>
    </div>
  );
}

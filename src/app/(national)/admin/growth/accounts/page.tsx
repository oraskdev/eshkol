import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { labels, personas, type Action } from "@/lib/learning/catalog";
import { maskEmail, METHOD_HE } from "@/lib/learning/signup-attribution";
import { ACCOUNT_LIST_SELECT, accountOrder, accountQueryString, accountWhere, israelTime, PAGE_SIZE, parseAccountQuery, type AccountQuery } from "@/lib/growth/accounts-filter";
import "../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "חשבונות למידה | מרכז הצמיחה", robots: { index: false, follow: false } };

const fmt = (n: number) => n.toLocaleString("he-IL");

/**
 * Super-admin report of PUBLIC learning accounts (LearningAccount) only.
 * Classroom children, parents of the private class and staff never appear here.
 */
export default async function AccountsReport({ searchParams }: { searchParams: Promise<AccountQuery> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const f = parseAccountQuery(await searchParams);
  const where = accountWhere(f);
  // Explicit allowlist: no password hash, Google subject, share code or tokens are ever loaded.
  const select = ACCOUNT_LIST_SELECT;
  const [total, qaInScope, rows] = await Promise.all([
    prisma.learningAccount.count({ where }),
    prisma.learningAccount.count({ where: { AND: [where, { qaSynthetic: true }] } }),
    prisma.learningAccount.findMany({ where, select, orderBy: accountOrder(f.sort), skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  // Current login methods as booleans only (the secret values stay in the database).
  const ids = rows.map((r) => r.id);
  const [withGoogle, withPassword, lastActive] = ids.length
    ? await Promise.all([
        prisma.learningAccount.findMany({ where: { id: { in: ids }, googleSub: { not: null } }, select: { id: true } }),
        prisma.learningAccount.findMany({ where: { id: { in: ids }, passwordHash: { not: null } }, select: { id: true } }),
        prisma.learningEvent.groupBy({ by: ["accountId"], where: { accountId: { in: ids } }, _max: { at: true }, _count: { _all: true } }),
      ])
    : [[], [], []];
  const g = new Set(withGoogle.map((r) => r.id)), pw = new Set(withPassword.map((r) => r.id));
  const act = new Map(lastActive.map((r) => [r.accountId, r]));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const back = accountQueryString(f);
  const scopeText = f.scope === "period"
    ? `נרשמו בין ${f.period.first} ל-${f.period.last} (ימי UTC, כמו בכרטיס "נרשמים חדשים")`
    : "כל חשבונות הלמידה הציבוריים (כמו בכרטיס \"חשבונות למידה\")";
  const loginMethods = (id: string) => [g.has(id) && "Google", pw.has(id) && "סיסמה"].filter(Boolean).join(" + ") || "—";

  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div>
          <span className="growth-kicker">מרכז הצמיחה · משפך הרשמה</span>
          <h1>חשבונות למידה</h1>
          <p>{scopeText}</p>
        </div>
        <Link prefetch={false} className="growth-export" href={"/admin/growth" + (f.scope === "period" ? "?" + f.period.query : "")}>→ חזרה למרכז הצמיחה</Link>
      </header>

      <div className="growth-metrics" aria-label="סיכום">
        <div className="growth-metric"><span>סה״כ בדוח</span><strong>{fmt(total)}</strong><small>{f.qa === "include" ? "כולל חשבונות שסומנו כבדיקה" : f.qa === "exclude" ? "ללא חשבונות שסומנו כבדיקה" : "רק חשבונות שסומנו כבדיקה"}</small></div>
        <div className="growth-metric"><span>מסומנים כבדיקה בטווח</span><strong>{fmt(qaInScope)}</strong><small>סימון ידני של מנהל ראשי בלבד; לא ניחוש לפי כתובת</small></div>
      </div>

      <section className="growth-panel">
        <h2>סינון</h2>
        <form className="growth-period" action="/admin/growth/accounts">
          <input type="hidden" name="scope" value={f.scope} />
          {f.scope === "period" && <><label>מתאריך<input type="date" name="from" defaultValue={f.period.first} /></label><label>עד תאריך<input type="date" name="to" defaultValue={f.period.last} /></label></>}
          <label>חיפוש באימייל<input type="search" name="q" defaultValue={f.q} maxLength={80} placeholder="חלק מכתובת" /></label>
          <label>שיטת הרשמה<select name="method" defaultValue={f.method}><option value="">הכול</option><option value="email">אימייל וסיסמה</option><option value="google">Google</option><option value="unknown">לא נשמר (חשבונות ישנים)</option></select></label>
          <label>אימות<select name="verified" defaultValue={f.verified}><option value="">הכול</option><option value="yes">מאומת</option><option value="no">לא מאומת</option></select></label>
          <label>קהל<select name="persona" defaultValue={f.persona}><option value="">הכול</option><option value="none">לא נבחר</option>{personas.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
          <label>חשבונות בדיקה<select name="qa" defaultValue={f.qa}><option value="include">לכלול</option><option value="exclude">להסתיר</option><option value="only">רק בדיקה</option></select></label>
          <label>מיון<select name="sort" defaultValue={f.sort}><option value="new">חדשים קודם</option><option value="old">ישנים קודם</option><option value="email">לפי אימייל</option></select></label>
          <button>הצגה</button>
        </form>
        <p className="growth-muted">
          {f.scope === "period"
            ? <Link prefetch={false} href={"/admin/growth/accounts"}>להצגת כל החשבונות</Link>
            : <Link prefetch={false} href={"/admin/growth/accounts?scope=period&d=7"}>להצגת נרשמים חדשים (7 ימים)</Link>}
          {" · "}<a href={"/admin/growth/accounts/export?" + back}>ייצוא סיכום מצטבר (CSV, ללא כתובות)</a>
        </p>
      </section>

      <section className="growth-panel" aria-live="polite">
        <h2>{fmt(total)} חשבונות · עמוד {fmt(f.page)} מתוך {fmt(pages)}</h2>
        {rows.length === 0 ? (
          <p className="growth-muted">אין חשבונות שמתאימים לסינון.</p>
        ) : (
          <div className="growth-table growth-accounts">
            <table>
              <thead><tr><th>אימייל (מוסתר)</th><th>נוצר (שעון ישראל)</th><th>אימות</th><th>שיטת הרשמה מקורית</th><th>שיטות כניסה כיום</th><th>פעולה שהובילה להרשמה</th><th>קהל</th><th>פעילות</th><th></th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const a = act.get(r.id);
                  return (
                    <tr key={r.id}>
                      <td data-label="אימייל" dir="ltr">{maskEmail(r.email)}{r.qaSynthetic && <span className="growth-tag">בדיקה</span>}</td>
                      <td data-label="נוצר">{israelTime(r.createdAt)}</td>
                      <td data-label="אימות">{r.verifiedAt ? "מאומת" : "לא מאומת"}</td>
                      <td data-label="שיטת הרשמה">{r.signupMethod ? METHOD_HE[r.signupMethod] ?? r.signupMethod : "לא נשמר"}</td>
                      <td data-label="כניסה כיום">{loginMethods(r.id)}</td>
                      <td data-label="פעולה">{r.signupAction ? labels[r.signupAction as Action] ?? r.signupAction : "לא ידוע"}</td>
                      <td data-label="קהל">{r.persona ?? "לא נבחר"}</td>
                      <td data-label="פעילות">{a ? `${fmt(a._count._all)} פעולות · אחרונה ${israelTime(a._max.at!)}` : "אין פעולות רשומות"}</td>
                      <td><Link prefetch={false} className="growth-row-link" href={`/admin/growth/accounts/${r.id}?back=${encodeURIComponent(back)}`}>פרטים ←</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <nav className="growth-ranges" aria-label="עמודים">
            {f.page > 1 && <Link prefetch={false} href={"/admin/growth/accounts?" + accountQueryString(f, { page: String(f.page - 1) })}>→ הקודם</Link>}
            {f.page < pages && <Link prefetch={false} href={"/admin/growth/accounts?" + accountQueryString(f, { page: String(f.page + 1) })}>הבא ←</Link>}
          </nav>
        )}
        <p className="growth-muted">
          מקור: טבלת חשבונות הלמידה הציבוריים. כתובות מוסתרות ברשימה; חשיפה מלאה רק בדף הפרטים ונרשמת ביומן.
          ״שיטת הרשמה מקורית״ ו״פעולה שהובילה להרשמה״ נשמרות רק לחשבונות שנפתחו מ-5 בדצמבר 2026 ואילך; לחשבונות ישנים הן מוצגות כ״לא נשמר״ ולא משוחזרות בניחוש.
          ״שיטות כניסה כיום״ אינן מעידות איך החשבון נפתח במקור.
        </p>
      </section>
    </div>
  );
}

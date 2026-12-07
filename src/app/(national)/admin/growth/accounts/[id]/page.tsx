import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/services/activity";
import { labels, type Action } from "@/lib/learning/catalog";
import { maskEmail, METHOD_HE } from "@/lib/learning/signup-attribution";
import { ACCOUNT_DETAIL_SELECT, israelTime, safeBackQuery } from "@/lib/growth/accounts-filter";
import { setAccountQaAction } from "../actions";
import "../../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "פרטי חשבון | מרכז הצמיחה", robots: { index: false, follow: false } };

const fmt = (n: number) => n.toLocaleString("he-IL");
const UNKNOWN = "לא נשמר";

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <tr><th scope="row">{k}</th><td>{v}</td></tr>;
}

export default async function AccountDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ back?: string; reveal?: string }> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[a-z0-9]{10,40}$/i.test(id)) notFound();
  if (!rateLimit("growth-account-detail:" + auth.userId, 300, 10 * 60_000)) return <p role="alert">יותר מדי צפיות בפרטי חשבונות. נסו שוב בעוד כמה דקות.</p>;

  // Explicit allowlist. Hashes, Google subject, share code, sessions and tokens are never selected.
  const a = await prisma.learningAccount.findUnique({
    where: { id },
    select: ACCOUNT_DETAIL_SELECT,
  });
  if (!a) notFound();
  const reveal = sp.reveal === "1";
  const now = new Date();
  const [google, password, byKind, recent, saved, activeSessions, hasPlan] = await Promise.all([
    prisma.learningAccount.count({ where: { id, googleSub: { not: null } } }),
    prisma.learningAccount.count({ where: { id, passwordHash: { not: null } } }),
    prisma.learningEvent.groupBy({ by: ["kind"], where: { accountId: id }, _count: { _all: true }, _max: { at: true } }),
    prisma.learningEvent.findMany({ where: { accountId: id }, orderBy: { at: "desc" }, take: 15, select: { slug: true, kind: true, at: true } }),
    prisma.learningItem.count({ where: { accountId: id } }),
    prisma.learningSession.count({ where: { accountId: id, expiresAt: { gt: now } } }),
    prisma.learningPlan.count({ where: { accountId: id } }),
  ]);
  await audit(auth.userId, reveal ? "LEARNING_ACCOUNT_EMAIL_REVEALED" : "LEARNING_ACCOUNT_VIEWED", id);
  const back = safeBackQuery(sp.back);
  const listHref = "/admin/growth/accounts" + (back ? "?" + back : "");
  const self = `/admin/growth/accounts/${id}` + (back ? `?back=${encodeURIComponent(back)}` : "");
  const lastActivity = byKind.reduce<Date | null>((m, k) => (k._max.at && (!m || k._max.at > m) ? k._max.at : m), null);

  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div>
          <span className="growth-kicker">מרכז הצמיחה · חשבונות למידה</span>
          <h1 dir="ltr" style={{ textAlign: "right" }}>{reveal ? a.email : maskEmail(a.email)}</h1>
          <p>{a.qaSynthetic ? "מסומן כחשבון בדיקה" : "חשבון למידה ציבורי"}</p>
        </div>
        <Link prefetch={false} className="growth-export" href={listHref}>→ חזרה לרשימה</Link>
      </header>

      <div className="growth-grid">
        <section className="growth-panel">
          <h2>פרטי החשבון</h2>
          <div className="growth-table"><table><tbody>
            <Row k="אימייל" v={reveal
              ? <span dir="ltr">{a.email}</span>
              : <><span dir="ltr">{maskEmail(a.email)}</span> · <Link prefetch={false} href={self + (back ? "&" : "?") + "reveal=1"}>הצגת הכתובת (נרשם ביומן)</Link></>} />
            <Row k="נוצר" v={israelTime(a.createdAt) + " (שעון ישראל)"} />
            <Row k="אימות אימייל" v={a.verifiedAt ? "מאומת · " + israelTime(a.verifiedAt) : "לא מאומת"} />
            <Row k="קהל (בחירה עצמית)" v={a.persona ?? "לא נבחר"} />
            <Row k="גרסת הסכמה" v={a.consentVersion ?? UNKNOWN} />
            <Row k="קבלת חומרים במייל" v={a.receiveResources ? "כן" : "לא"} />
          </tbody></table></div>
        </section>

        <section className="growth-panel">
          <h2>איך החשבון נפתח</h2>
          <div className="growth-table"><table><tbody>
            <Row k="שיטת הרשמה מקורית" v={a.signupMethod ? METHOD_HE[a.signupMethod] ?? a.signupMethod : UNKNOWN} />
            <Row k="פעולה שהובילה להרשמה" v={a.signupAction ? labels[a.signupAction as Action] ?? a.signupAction : "לא ידוע"} />
            <Row k="דף שבו התחילה ההרשמה" v={a.signupPath ? <Link prefetch={false} href={a.signupPath} dir="ltr">{a.signupPath}</Link> : UNKNOWN} />
            <Row k="אתר מפנה / קמפיין" v="לא נאסף לחשבונות (לא נשמר)" />
            <Row k="שיטות כניסה מחוברות כיום" v={[google && "Google", password && "אימייל וסיסמה"].filter(Boolean).join(" + ") || "—"} />
          </tbody></table></div>
          <p className="growth-muted">שיטות הכניסה של היום אינן מעידות איך החשבון נפתח במקור. לחשבונות שנפתחו לפני ששמירת המקור הופעלה מוצג ״{UNKNOWN}״ — ללא ניחוש מנתונים מצטברים.</p>
        </section>

        <section className="growth-panel">
          <h2>פעילות</h2>
          <div className="growth-mini-metrics">
            <div className="growth-metric"><span>פעולות רשומות</span><strong>{fmt(byKind.reduce((n, k) => n + k._count._all, 0))}</strong><small>{lastActivity ? "אחרונה " + israelTime(lastActivity) : "אין"}</small></div>
            <div className="growth-metric"><span>שמורים באוסף</span><strong>{fmt(saved)}</strong><small>{hasPlan ? "יש תוכנית לימוד" : "אין תוכנית לימוד"}</small></div>
            <div className="growth-metric"><span>חיבורים פעילים</span><strong>{fmt(activeSessions)}</strong><small>מכשירים מחוברים כעת (ללא פרטי מכשיר)</small></div>
          </div>
          <h3>לפי סוג פעולה</h3>
          {byKind.length ? (
            <ul className="growth-bars">{byKind.sort((x, y) => y._count._all - x._count._all).map((k) => <li key={k.kind}><div><span>{labels[k.kind as Action] ?? k.kind}</span><b>{fmt(k._count._all)}</b></div></li>)}</ul>
          ) : <p className="growth-muted">אין פעולות רשומות.</p>}
        </section>

        <section className="growth-panel">
          <h2>פעולות אחרונות</h2>
          {recent.length ? (
            <div className="growth-table"><table><thead><tr><th>מתי</th><th>פעולה</th><th>משאב</th></tr></thead><tbody>
              {recent.map((e, i) => <tr key={i}><td>{israelTime(e.at)}</td><td>{labels[e.kind as Action] ?? e.kind}</td><td dir="ltr">{e.slug}</td></tr>)}
            </tbody></table></div>
          ) : <p className="growth-muted">אין פעולות רשומות.</p>}
        </section>

        <section className="growth-panel">
          <h2>סיווג בדיקה</h2>
          <p>{a.qaSynthetic ? `מסומן כחשבון בדיקה${a.qaMarkedAt ? " מאז " + israelTime(a.qaMarkedAt) : ""}. ניתן להסתיר חשבונות כאלה בדוחות.` : "לא מסומן. סמנו רק חשבון שאתם יודעים בוודאות שנפתח לבדיקה."}</p>
          <form action={setAccountQaAction}>
            <input type="hidden" name="id" value={a.id} />
            <input type="hidden" name="qa" value={a.qaSynthetic ? "0" : "1"} />
            <button className="growth-export">{a.qaSynthetic ? "ביטול סימון הבדיקה" : "סימון כחשבון בדיקה"}</button>
          </form>
        </section>
      </div>
    </div>
  );
}

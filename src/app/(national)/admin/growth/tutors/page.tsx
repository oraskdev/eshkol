import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { israelTime } from "@/lib/growth/accounts-filter";
import { approvedAds, reviewQueue, tutorTotals } from "@/lib/tutors/ads";
import { cityName, gradeName, PLACES, priceText, REJECT_REASONS, SUBJECTS, TEACH_LANGS, type TutorAdData } from "@/lib/tutors/options";
import { scriptOf } from "@/lib/tutors/parse";
import { decideAction, noticesAction, takeDownAction } from "./actions";
import { ImportForm } from "./ImportForm";
import "../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "מורים פרטיים | מרכז הצמיחה", robots: { index: false, follow: false } };

const PER_PAGE = 50;
const he = (s: string) => s;
const SCRIPT_HE = { he: "עברית", ar: "ערבית", ru: "רוסית", latin: "אנגלית או צרפתית" };
const MESSAGES: Record<string, string> = {
  approve: "המודעה אושרה.", reject: "המודעה הוחזרה לתיקון.", down: "המודעה הוסרה מהלוח.", notices: "ההודעות נשלחות עכשיו.",
  changed: "המודעה השתנתה או כבר טופלה. בדקו את הנוסח המעודכן.", read: "כדי לאשר יש לסמן שקראתם את כל הטקסט.",
};

function Ad({ ad }: { ad: TutorAdData }) {
  return (
    <>
      <h3><bdi>{ad.name}</bdi></h3>
      <p>{ad.subjects.map((k) => SUBJECTS[k]).join(", ")} · {ad.grades.map((g) => gradeName(g, he, "he")).join(", ")}</p>
      <p>{[cityName(ad.city, "he"), ...ad.places.map((p) => PLACES[p])].filter(Boolean).join(", ")} · {ad.langs.map((l) => TEACH_LANGS[l]).join(", ")} · {priceText(ad, he)}</p>
      <p dir="auto" style={{ whiteSpace: "pre-line" }}>{ad.description}</p>
    </>
  );
}
const Reasons = () => (
  <label>סיבה<select name="reason" defaultValue="unclear">{Object.entries(REJECT_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
);

/** Review queue of private tutors' ads. Super admin only; e-mail addresses are never shown here. */
export default async function TutorsAdmin({ searchParams }: { searchParams: Promise<{ m?: string; page?: string }> }) {
  const auth = await requireZone("admin");
  if (!auth.isSuperAdmin) notFound();
  const q = await searchParams, page = Math.max(1, Math.min(1000, Math.trunc(Number(q.page)) || 1));
  const [totals, queue, approved] = await Promise.all([tutorTotals(), reviewQueue(), approvedAds((page - 1) * PER_PAGE, PER_PAGE + 1)]);
  const metrics: [string, number, string][] = [
    ["מאושרים", totals.live, `פתיחה להורים: מ־30 מורים, מהם 15 בהכנה לכיתה א׳ (עכשיו ${totals.firstGrade})`],
    ["ממתינים לבדיקה", totals.pending, "היעד: תשובה תוך 48 שעות"],
    ["עוד לא אישרו אימייל", totals.unverified, "יופיעו כאן אחרי שיאשרו"],
    ["הוחזרו לתיקון", totals.returned, `מתוך הייבוא: ${totals.imported} מורים`],
  ];
  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div><span className="growth-kicker">מרכז הצמיחה</span><h1>מורים פרטיים</h1><p>לפני הפתיחה להורים מוצג באתר רק מספר המורים, החל מעשרה. תיבת המורים בעמודי השיעורים מוצגת בינתיים רק לך.</p></div>
        <Link prefetch={false} className="growth-export" href="/tutors">לעמוד באתר</Link>
      </header>
      {q.m && MESSAGES[q.m] && <p role="status"><strong>{MESSAGES[q.m]}</strong></p>}
      <div className="growth-metrics">{metrics.map(([k, n, note]) => <div key={k} className="growth-metric"><span>{k}</span><strong>{n.toLocaleString("he-IL")}</strong><small>{note}</small></div>)}</div>

      <section className="growth-panel" id="queue">
        <h2>ממתינים לבדיקה</h2>
        {!queue.length && <p className="growth-muted">אין מודעות שממתינות.</p>}
        {queue.map((r) => {
          const script = scriptOf(r.draft.description);
          return (
            <article key={r.id} style={{ borderTop: "1px solid var(--line,#d5e2e7)", paddingBlock: "1rem" }}>
              <p className="growth-muted">{israelTime(r.updatedAt)}{r.imported && " · מהקובץ"}{r.live && " · עריכה של מודעה מאושרת"} · שפה: {SCRIPT_HE[script]}</p>
              <Ad ad={r.draft} />
              {r.live && <details><summary>הנוסח שמאושר עכשיו</summary><Ad ad={r.live} /></details>}
              <form action={decideAction} className="growth-period">
                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="revision" value={r.revision} />
                <label style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><input type="checkbox" name="read" />{script === "he" ? "קראתי את כל הטקסט" : `קראתי והבנתי את כל הטקסט (${SCRIPT_HE[script]})`}</label>
                <button name="decision" value="approve">אישור</button>
              </form>
              <form action={decideAction} className="growth-period">
                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="revision" value={r.revision} />
                <Reasons /><button name="decision" value="reject">החזרה לתיקון</button>
              </form>
            </article>
          );
        })}
      </section>

      <section className="growth-panel" id="import">
        <h2>הוספת מורים מקובץ</h2>
        <p className="growth-muted">רק מורים שאישרו פרסום בכתב. לכל אחד נשלחת הודעה עם קישור לצפייה בפרטים ולהסרה. הקובץ עצמו לא נשמר, ומספרי טלפון לא נקלטים.</p>
        <ImportForm />
        {totals.noticesLeft > 0 && <form action={noticesAction}><p>{totals.noticesLeft} מורים עוד לא קיבלו הודעה. <button>שליחה חוזרת</button></p></form>}
      </section>

      <section className="growth-panel" id="approved">
        <h2>מאושרים</h2>
        {!approved.length && <p className="growth-muted">עדיין אין מורים מאושרים.</p>}
        {approved.slice(0, PER_PAGE).map((r) => (
          <details key={r.id} style={{ borderTop: "1px solid var(--line,#d5e2e7)", paddingBlock: ".6rem" }}>
            <summary><bdi>{r.live.name}</bdi> · {r.live.subjects.map((k) => SUBJECTS[k]).join(", ")} · {cityName(r.live.city, "he") || "בזום"}{r.imported && " · מהקובץ"}</summary>
            <Ad ad={r.live} />
            <form action={takeDownAction} className="growth-period"><input type="hidden" name="id" value={r.id} /><Reasons /><button>הסרה מהלוח</button></form>
          </details>
        ))}
        <nav className="growth-ranges" aria-label="עמודים">
          {page > 1 && <Link prefetch={false} href={`?page=${page - 1}#approved`}>→ הקודם</Link>}
          {approved.length > PER_PAGE && <Link prefetch={false} href={`?page=${page + 1}#approved`}>הבא ←</Link>}
        </nav>
      </section>
    </div>
  );
}

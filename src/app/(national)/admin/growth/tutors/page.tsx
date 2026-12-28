import Link from "next/link";
import { notFound } from "next/navigation";
import { requireZone } from "@/lib/auth/session";
import { israelTime } from "@/lib/growth/accounts-filter";
import { approvedAds, reviewQueue, tutorTotals } from "@/lib/tutors/ads";
import { boardCounts, boardOpen, OPEN_FROM } from "@/lib/tutors/board";
import { HIDE_AFTER, reportedAds } from "@/lib/tutors/contact";
import { phoneTutors } from "@/lib/tutors/import";
import { cityName, gradeName, PLACES, priceText, REJECT_REASONS, REPORT_REASONS, type ReportReason, SUBJECTS, TEACH_LANGS, type TutorAdData } from "@/lib/tutors/options";
import { scriptOf } from "@/lib/tutors/parse";
import { boardAction, decideAction, keepAction, noticesAction, openingNoticesAction, takeDownAction } from "./actions";
import { ImportForm } from "./ImportForm";
import { PhoneNotices } from "./PhoneNotices";
import "../growth.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "מורים פרטיים | מרכז הצמיחה", robots: { index: false, follow: false } };

const PER_PAGE = 50;
const he = (s: string) => s;
const SCRIPT_HE = { he: "עברית", ar: "ערבית", ru: "רוסית", latin: "אנגלית או צרפתית" };
const MESSAGES: Record<string, string> = {
  approve: "המודעה אושרה.", reject: "המודעה הוחזרה לתיקון.", down: "המודעה הוסרה מהלוח.", notices: "ההודעות נשלחות עכשיו.",
  changed: "המודעה השתנתה או כבר טופלה. בדקו את הנוסח המעודכן.", read: "כדי לאשר יש לסמן שקראתם את כל הטקסט.",
  opened: "הלוח פתוח להורים.", closed: "הלוח נסגר להורים.", few: "עוד אין מספיק מורים לפתיחה.", legal: "כדי לפתוח יש לסמן שהתנאים והפרטיות נבדקו.", kept: "המודעה נשארת בלוח והדיווחים נמחקו.",
};

function Ad({ ad }: { ad: TutorAdData }) {
  return (
    <>
      <h3><bdi>{ad.name}</bdi></h3>
      <p>{ad.subjects.map((k) => SUBJECTS[k]).join(", ")} · {ad.grades.map((g) => gradeName(g, he, "he")).join(", ") || "כיתות לא צוינו"}</p>
      <p>{[cityName(ad.city, "he"), ...ad.places.map((p) => PLACES[p])].filter(Boolean).join(", ") || "מקום לא צוין"} · {ad.langs.map((l) => TEACH_LANGS[l]).join(", ") || "שפה לא צוינה"} · {priceText(ad, he)}</p>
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
  const [phones, open, board, reports, totals, queue, approved] = await Promise.all([phoneTutors(), boardOpen(), boardCounts(), reportedAds(), tutorTotals(), reviewQueue(), approvedAds((page - 1) * PER_PAGE, PER_PAGE + 1)]);
  const metrics: [string, number, string][] = [
    ["חשבונות עם מודעה", totals.accounts, "כל חשבון נספר פעם אחת, גם אם שלח כמה מודעות"],
    ["חשבונות עם אימייל מאומת", totals.verifiedAccounts, "מתוך החשבונות עם מודעה"],
    ["חשבונות עם מודעה מאושרת", totals.approvedAccounts, "כולל מודעה מאושרת שעריכתה בבדיקה"],
    ["כל המודעות", totals.listings, `ללא חשבון מקושר: ${totals.unclaimed}`],
    ["מודעות מאושרות", totals.live, `בהכנה לכיתה א׳: ${totals.firstGrade}`],
    ["ממתינים לבדיקה", totals.pending, "היעד: תשובה תוך 48 שעות"],
    ["עוד לא אישרו אימייל", totals.unverified, "יופיעו כאן אחרי שיאשרו"],
    ["הוחזרו לתיקון", totals.returned, "אפשר לשלוח שוב לאחר תיקון"],
  ];
  return (
    <div className="growth" dir="rtl">
      <header className="growth-header">
        <div><span className="growth-kicker">מרכז הצמיחה</span><h1>מורים פרטיים</h1><p>{open ? "הלוח פתוח להורים: רשימת המורים, הפנייה אליהם והתיבה בעמודי השיעורים." : "לפני הפתיחה להורים מוצג באתר רק מספר המודעות הזמינות, החל מעשר. את הלוח ואת התיבה בעמודי השיעורים אפשר לראות בינתיים רק מכאן."}</p></div>
        <Link prefetch={false} className="growth-export" href="/tutors">לעמוד באתר</Link>
      </header>
      {q.m && MESSAGES[q.m] && <p role="status"><strong>{MESSAGES[q.m]}</strong></p>}
      <h2>כמה מורים הצטרפו?</h2>
      <p className="growth-muted">הנתונים מתייחסים למודעות הקיימות כרגע, ללא חשבונות בדיקה. חשבון שנטל אחריות על מודעה מיובאת נכלל בספירה. מחיקת המודעה האחרונה מוציאה את החשבון מהספירה.</p>
      <div className="growth-metrics">{metrics.map(([k, n, note]) => <div key={k} className="growth-metric"><span>{k}</span><strong>{n.toLocaleString("he-IL")}</strong><small>{note}</small></div>)}</div>

      <section className="growth-panel" id="board">
        <h2>{open ? "הלוח פתוח להורים" : "פתיחה להורים"}</h2>
        <p>מודעות שאפשר להציג: {board.tutors} מתוך {OPEN_FROM.tutors}. בהכנה לכיתה א׳: {board.firstGrade} מתוך {OPEN_FROM.firstGrade}.</p>
        {!open && !board.ready && <p>כדי להגיע לסף הפתיחה חסרות {Math.max(0, OPEN_FROM.tutors - board.tutors)} מודעות בסך הכול. להשלמת היעד בהכנה לכיתה א׳ חסרות {Math.max(0, OPEN_FROM.firstGrade - board.firstGrade)} מודעות בתחום זה. כל מודעה בתחום נספרת גם ביעד הכללי.</p>}
        {open ? (
          <>
            {board.noticesLeft > 0 && <form action={openingNoticesAction} className="growth-period"><p>{board.noticesLeft} מודעות של מורים שביקשו הודעה על הפתיחה ועוד לא קיבלו. <button>שליחת ההודעות</button></p></form>}
            <form action={boardAction} className="growth-period"><input type="hidden" name="open" value="0" /><button>סגירת הלוח להורים</button></form>
          </>
        ) : (
          <>
            <p><Link prefetch={false} href="/tutors?preview=1">תצוגה מקדימה של הלוח</Link></p>
            <form action={boardAction} className="growth-period">
              <input type="hidden" name="open" value="1" />
              <label style={{ display: "flex", gap: ".5rem", alignItems: "center" }}><input type="checkbox" name="legal" />עורך דין בדק את התנאים, הפרטיות והכללים לעבודה עם קטינים</label>
              <button disabled={!board.ready}>פתיחת הלוח להורים</button>
            </form>
            {!board.ready && <p className="growth-muted">הכפתור ייפתח כשיהיו מספיק מורים.</p>}
          </>
        )}
      </section>

      {reports.length > 0 && (
        <section className="growth-panel" id="reports">
          <h2>דיווחים על מודעות</h2>
          <p className="growth-muted">אחרי {HIDE_AFTER} דיווחים מחשבונות שונים המודעה מוסתרת עד להחלטה שלך.</p>
          {reports.map((r) => (
            <article key={r.id} style={{ borderTop: "1px solid var(--line,#d5e2e7)", paddingBlock: "1rem" }}>
              <p><strong>{r.hidden ? "מוסתרת" : "עדיין בלוח"}</strong> · {r.reasons.map((x) => REPORT_REASONS[x as ReportReason] ?? x).join(", ")}</p>
              <Ad ad={r.ad} />
              <form action={keepAction} className="growth-period"><input type="hidden" name="id" value={r.id} /><button>המודעה תקינה, להשאיר</button></form>
              <form action={takeDownAction} className="growth-period"><input type="hidden" name="id" value={r.id} /><Reasons /><button>הסרה מהלוח</button></form>
            </article>
          ))}
        </section>
      )}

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
        <p className="growth-muted">רק מורים שאישרו פרסום. מי שיש לו אימייל מקבל הודעה עם קישור לצפייה בפרטים ולהסרה, ולמי שיש רק טלפון שולחים אותה בוואטסאפ. מורה מופיע בלוח אחרי שההודעה נשלחה. מה שלא כתוב בקובץ יופיע באתר כ״לא צוין״. הקובץ עצמו לא נשמר.</p>
        <ImportForm />
        {totals.noticesLeft > 0 && <form action={noticesAction} className="growth-period"><p>{totals.noticesLeft} מורים עוד לא קיבלו הודעה. <button>שליחה חוזרת</button></p></form>}
      </section>

      {phones.left > 0 && (
        <section className="growth-panel" id="phones">
          <h2>מורים עם טלפון בלבד</h2>
          <p className="growth-muted">{phones.left.toLocaleString("he-IL")} עוד לא קיבלו הודעה. כל לחיצה פותחת הודעה מוכנה עם קישור אישי למורה, ונשאר רק לשלוח אותה. אחרי הלחיצה המורה יכול להופיע בלוח.</p>
          <PhoneNotices rows={phones.rows.filter((r) => r.mobile).map((r) => ({ id: r.id, name: r.ad.name, about: r.ad.subjects.map((k) => SUBJECTS[k]).join(", ") }))} />
          {phones.left > phones.rows.length && <p className="growth-muted">מוצגים {phones.rows.length} הראשונים. אחרי שליחה, רעננו את העמוד כדי לראות את הבאים.</p>}
        </section>
      )}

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

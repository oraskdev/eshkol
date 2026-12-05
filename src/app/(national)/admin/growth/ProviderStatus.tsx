import { prisma } from "@/lib/db";
import { CATEGORY_HE, NEEDS_OWNER, type FailureCategory } from "@/lib/provider-circuit";

const when = (d: Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" }).format(d) : "—";

/** Private operations status of the paid AI authoring pipeline (super admin only, never public). */
export async function ProviderStatus() {
  const dayAgo = new Date(Date.now() - 86_400_000);
  const [circuit, lastOk, results, drafts] = await Promise.all([
    prisma.providerCircuit.findUnique({ where: { provider: "openai" } }),
    prisma.editorialCharge.findFirst({ where: { result: "METERED" }, orderBy: { createdAt: "desc" }, select: { createdAt: true, task: true } }),
    prisma.editorialCharge.groupBy({ by: ["result"], where: { createdAt: { gte: dayAgo } }, _count: { _all: true } }),
    prisma.editorialLearningDraft.count(),
  ]);
  const open = circuit?.state === "open";
  const category = (circuit?.category ?? null) as FailureCategory | null;
  const needsOwner = open && category ? NEEDS_OWNER.includes(category) : false;
  return (
    <section id="ai-provider" className="growth-panel">
      <h2>ניהול אוטומציה — כתיבת תוכן בעזרת AI</h2>
      <div className="growth-mini-metrics">
        <div className="growth-metric">
          <span>מצב</span>
          <strong>{open ? (needsOwner ? "מושהה — נדרשת פעולה" : "מושהה זמנית") : circuit ? "פעיל" : "טרם נבדק"}</strong>
          <small>{open && category ? CATEGORY_HE[category] : "כל מסלולי הכתיבה משתמשים במפסק משותף אחד"}</small>
        </div>
        <div className="growth-metric">
          <span>ניסיון בדיקה הבא</span>
          <strong>{open ? when(circuit?.retryAt) : "—"}</strong>
          <small>{open ? `${circuit?.failures ?? 0} כשלים רצופים · נפתח ${when(circuit?.openedAt)}` : "בקשה אחת בודקת את הספק כשמגיע הזמן"}</small>
        </div>
        <div className="growth-metric">
          <span>בקשה מוצלחת אחרונה</span>
          <strong>{when(circuit?.lastSuccessAt ?? lastOk?.createdAt)}</strong>
          <small>{lastOk ? "מסלול: " + lastOk.task : "אין רישום"}</small>
        </div>
        <div className="growth-metric">
          <span>טיוטות בתור</span>
          <strong>{drafts.toLocaleString("he-IL")}</strong>
          <small>עבודה שמורה וממשיכה מאותה נקודה אחרי החידוש</small>
        </div>
      </div>
      {open && circuit?.code && <p className="growth-muted">קוד מהספק: <code dir="ltr">{circuit.code}</code></p>}
      {needsOwner && category === "quota" && (
        <p role="status"><b>מה צריך לעשות:</b> לטעון אשראי בחשבון OpenAI של הארגון (Settings → Billing). אין צורך לשנות דבר באתר — הכתיבה תתחדש מעצמה בבדיקה הבאה שתצליח. האתר, החדשות והגלישה ממשיכים לפעול כרגיל.</p>
      )}
      {needsOwner && category === "auth" && <p role="status"><b>מה צריך לעשות:</b> להחליף את מפתח ה-API במשתני הסביבה של השרת.</p>}
      <h3>תוצאות בקשות ב-24 השעות האחרונות</h3>
      {results.length ? (
        <ul className="growth-bars">
          {results.sort((a, b) => b._count._all - a._count._all).map((r) => (
            <li key={r.result}><div><span dir="ltr">{r.result}</span><b>{r._count._all.toLocaleString("he-IL")}</b></div></li>
          ))}
        </ul>
      ) : <p className="growth-muted">לא נשלחו בקשות ב-24 השעות האחרונות.</p>}
      <p className="growth-muted">מקור: ספר החיובים הפנימי וטבלת מצב הספק. בקשות שנדחו בגלל יתרה אינן מחויבות. זה אינו חשבון ספק ואינו כולל תשתית.</p>
    </section>
  );
}

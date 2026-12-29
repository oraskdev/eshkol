import { prisma } from "@/lib/db";
import { CATEGORY_HE, NEEDS_OWNER, type FailureCategory } from "@/lib/provider-circuit";

const when = (d: Date | null | undefined) =>
  d ? new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", dateStyle: "short", timeStyle: "short" }).format(d) : "—";

/** Private operations status of the paid AI authoring pipeline (super admin only, never public). */
export async function ProviderStatus() {
  const dayAgo = new Date(Date.now() - 86_400_000);
  const [circuit, xai, lastOk, results, drafts] = await Promise.all([
    prisma.providerCircuit.findUnique({ where: { provider: "openai" } }),
    prisma.providerCircuit.findUnique({ where: { provider: "xai-text" } }),
    prisma.editorialCharge.findFirst({ where: { result: "METERED" }, orderBy: { createdAt: "desc" }, select: { createdAt: true, task: true, model: true } }),
    prisma.editorialCharge.groupBy({ by: ["result"], where: { createdAt: { gte: dayAgo } }, _count: { _all: true } }),
    prisma.editorialLearningDraft.count(),
  ]);
  const open = circuit?.state === "open";
  const category = (circuit?.category ?? null) as FailureCategory | null;
  const needsOwner = open && category ? NEEDS_OWNER.includes(category) : false;
  const xaiCategory = xai?.state === "open" ? ((xai.category ?? null) as FailureCategory | null) : null;
  const backup = !!process.env.XAI_API_KEY;
  return (
    <section id="ai-provider" className="growth-panel">
      <h2>ניהול אוטומציה — כתיבת תוכן בעזרת AI</h2>
      <div className="growth-mini-metrics">
        <div className="growth-metric">
          <span>מצב הכתיבה ב־OpenAI</span>
          <strong>{open ? (needsOwner ? "מושהה — נדרשת פעולה" : "מושהה זמנית") : circuit?.lastSuccessAt ? "זמין בבדיקה האחרונה" : "טרם נרשמה הצלחה"}</strong>
          <small>{open && category ? CATEGORY_HE[category] : "לפי הבדיקה האחרונה של מסלולי הכתיבה ב־OpenAI"}</small>
        </div>
        <div className="growth-metric">
          <span>ניסיון בדיקה הבא</span>
          <strong>{open ? when(circuit?.retryAt) : "—"}</strong>
          <small>{open ? `${circuit?.failures ?? 0} כשלים רצופים · נפתח ${when(circuit?.openedAt)}` : "בקשה אחת בודקת את הספק כשמגיע הזמן"}</small>
        </div>
        <div className="growth-metric">
          <span>הצלחה אחרונה ב־OpenAI</span>
          <strong>{when(circuit?.lastSuccessAt)}</strong>
        </div>
        <div className="growth-metric">
          <span>גיבוי לחדשות ב־xAI</span>
          <strong>{!backup ? "אין מפתח" : xaiCategory ? (NEEDS_OWNER.includes(xaiCategory) ? "מושהה — נדרשת פעולה" : "מושהה זמנית") : "מוכן"}</strong>
          <small>{backup && xaiCategory ? CATEGORY_HE[xaiCategory] : "החדשות עוברות אליו כשאין אשראי ב־OpenAI. שאר התכנים לא."}</small>
        </div>
        <div className="growth-metric">
          <span>מועד פתיחת הבקשה האחרונה שנמדדה (כל הספקים)</span>
          <strong>{when(lastOk?.createdAt)}</strong>
          <small>{lastOk ? <><bdi>{lastOk.model}</bdi> · <bdi>{lastOk.task}</bdi></> : "אין רישום"}</small>
        </div>
        <div className="growth-metric">
          <span>טיוטות בתור</span>
          <strong>{drafts.toLocaleString("he-IL")}</strong>
          <small>עבודה שמורה וממשיכה מאותה נקודה אחרי החידוש</small>
        </div>
      </div>
      {open && circuit?.code && <p className="growth-muted">קוד מהספק: <code dir="ltr">{circuit.code}</code></p>}
      {needsOwner && category === "quota" && (
        <p role="status"><b>מה צריך לעשות:</b> לטעון אשראי בחשבון OpenAI (Settings → Billing), או בחשבון xAI (console.x.ai → Billing) אם רוצים שרק החדשות ימשיכו. מספיק אחד מהם. אין צורך לשנות דבר באתר — הכתיבה תתחדש מעצמה בבדיקה הבאה שתצליח.</p>
      )}
      {needsOwner && category === "auth" && <p role="status"><b>מה צריך לעשות:</b> להחליף את מפתח ה-API במשתני הסביבה של השרת.</p>}
      <h3>רישומי הבקשות מכלל הספקים ב־24 השעות האחרונות</h3>
      {results.length ? (
        <ul className="growth-bars">
          {results.sort((a, b) => b._count._all - a._count._all).map((r) => (
            <li key={r.result}><div><span dir="ltr">{r.result}</span><b>{r._count._all.toLocaleString("he-IL")}</b></div></li>
          ))}
        </ul>
      ) : <p className="growth-muted">אין רישומי בקשות בטווח זה.</p>}
      <p className="growth-muted">מקור: ספר החיובים הפנימי וטבלת מצב הספק. בקשות שנדחו בגלל יתרה אינן מחויבות. זה אינו חשבון ספק ואינו כולל תשתית.</p>
    </section>
  );
}

import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { formatHeDateTime } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ConfirmButton } from "@/components/ui/forms";
import { adminDeleteDataAction, handleDeletionAction } from "../actions";

export const metadata = { title: "פרטיות ומחיקה" };
const SCOPE: Record<string, string> = { PHOTO_ONLY: "תמונות בלבד", FULL: "מחיקה מלאה" };
const STATUS: Record<string, string> = { PENDING: "⏳ ממתין", COMPLETED: "✅ בוצע", REJECTED: "נדחה" };

export default async function PrivacyPage() {
  await requireZone("admin");
  const room = await getClassRoom();
  const [requests, kids, consents, auditLog] = await Promise.all([
    prisma.deletionRequest.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 40, include: { requestedBy: { select: { displayName: true } } } }),
    prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true, sharedDisplay: true, onboardingStep: true, _count: { select: { photos: true } } } }),
    prisma.consentRecord.groupBy({ by: ["childId"], where: { granted: true, revokedAt: null }, _count: true }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { user: { select: { displayName: true } } } }),
  ]);
  const consentCount = new Map(consents.map((c) => [c.childId, c._count]));
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🛡️ פרטיות, הסכמות ומחיקת מידע</h1>
      <Panel title="📥 בקשות מחיקה מהורים">
        {requests.length === 0 ? <p className="text-ink/60">אין בקשות.</p> : (
          <table className="table-admin">
            <thead><tr><th>מתי</th><th>ילד/ה</th><th>מבקש/ת</th><th>היקף</th><th>הערה</th><th>סטטוס</th><th></th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="text-xs">{formatHeDateTime(r.createdAt)}</td><td className="font-semibold">{r.childName}</td><td>{r.requestedBy?.displayName ?? "—"}</td><td>{SCOPE[r.scope]}</td><td className="max-w-48 text-xs">{r.reason}</td><td>{STATUS[r.status]}</td>
                  <td>
                    {r.status === "PENDING" && (
                      <form action={handleDeletionAction} className="flex gap-1">
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message={`לבצע ${SCOPE[r.scope]} עבור ${r.childName}? אי אפשר לבטל.`} className="chip cursor-pointer bg-rose-100 text-rose-700">ביצוע מחיקה</ConfirmButton>
                        <button name="decision" value="reject" className="chip cursor-pointer">דחייה</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
      <Panel title="🧒 מצב הסכמות ומחיקה יזומה">
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>ילד/ה</th><th>הסכמות פעילות</th><th>הצגה משותפת</th><th>תמונה שמורה</th><th>מחיקה</th></tr></thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id}>
                  <td className="font-semibold">{k.firstName} <span className="font-normal text-ink/50">{k.lastName}</span></td>
                  <td>{k.onboardingStep >= 2 ? `✅ ${consentCount.get(k.id) ?? 0}` : <span className="text-ink/40">טרם</span>}</td>
                  <td>{k.sharedDisplay ? "✅" : "—"}</td>
                  <td>{k._count.photos ? "📷" : "—"}</td>
                  <td>
                    <div className="flex gap-1">
                      {k._count.photos > 0 && <form action={adminDeleteDataAction}><input type="hidden" name="childId" value={k.id} /><input type="hidden" name="scope" value="PHOTO_ONLY" /><ConfirmButton message={`למחוק את התמונות של ${k.firstName}?`} className="chip cursor-pointer">מחיקת תמונות</ConfirmButton></form>}
                      {k.onboardingStep > 0 && <form action={adminDeleteDataAction}><input type="hidden" name="childId" value={k.id} /><input type="hidden" name="scope" value="FULL" /><ConfirmButton message={`מחיקה מלאה של כל המידע של ${k.firstName}, כולל חשבון ההורה? אי אפשר לבטל.`} className="chip cursor-pointer text-rose-600">מחיקה מלאה</ConfirmButton></form>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink/55">מחיקה מלאה מסירה תמונות, התקדמות, חיית מחמד, הסכמות וחשבון ההורה. השם ברשימת הכיתה נשאר עם קוד הזמנה חדש, כדי שהמשפחה תוכל להצטרף שוב אם תרצה. להסרה מוחלטת מהרשימה — ״הסרה״ במסך התלמידים.</p>
      </Panel>
      <Panel title="📜 יומן פעולות רגישות">
        <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto text-sm">
          {auditLog.map((a) => <li key={a.id} className="flex justify-between gap-2 border-b border-grape-50 py-1"><span><b dir="ltr">{a.action}</b> · {a.user?.displayName ?? "מערכת"}</span><span className="text-xs text-ink/50">{formatHeDateTime(a.createdAt)}</span></li>)}
          {auditLog.length === 0 && <li className="text-ink/60">היומן ריק.</li>}
        </ul>
      </Panel>
    </div>
  );
}

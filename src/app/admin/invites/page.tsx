import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { Panel } from "@/components/staff/StaffShell";
import { ConfirmButton } from "@/components/ui/forms";
import { PrintButton } from "@/components/ui/PrintButton";
import { GrapeMark } from "@/components/brand/Logo";
import { regenerateInviteAction, resetChildDeviceAdminAction, revokeInviteAction } from "../actions";

export const metadata = { title: "קודי הזמנה" };
const STATUS: Record<string, string> = { ACTIVE: "🟢 פעיל (0/2)", USED: "✅ הורה נרשם", REVOKED: "⛔ בוטל" };

export default async function InvitesPage() {
  await requireZone("admin");
  const room = await getClassRoom();
  const kids = await prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { seatIndex: "asc" }, include: { invite: true } });
  const open = kids.filter((k) => k.invite?.status === "ACTIVE");
  const site = process.env.APP_URL?.replace(/^https?:\/\//, "").replace(/\/$/, "") || "כתובת האתר";
  return (
    <div className="flex flex-col gap-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold text-grape-800">🎟️ קודי הזמנה</h1>
        <div className="flex gap-2">
          <a href="/admin/export" className="btn3d btn-ghost btn-sm">⬇️ ייצוא CSV</a>
          <PrintButton />
        </div>
      </div>
      <Panel className="no-print">
        <p className="mb-3 text-sm text-ink/65">כל קוד מקושר לילד/ה אחד/ת ועובד <b>פעמיים</b>: פעם אחת להרשמת ההורה, ואחר כך פעם אחת לחיבור המכשיר של הילד/ה (נעול במצב ילדים). מוסרים אותו להורה באופן אישי. קוד ננעל אחרי 10 ניסיונות שגויים. ״הדפסה״ מפיקה כרטיסי הזמנה לגזירה לכל הקודים הפעילים.</p>
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>ילד/ה</th><th>קוד</th><th>הורה</th><th>מכשיר הילד/ה</th><th>פעולות</th></tr></thead>
            <tbody>
              {kids.map((k) => (
                <tr key={k.id}>
                  <td className="font-semibold">{k.firstName} <span className="font-normal text-ink/50">{k.lastName}</span></td>
                  <td dir="ltr" className="font-mono text-base tracking-wider">{k.invite && k.invite.status !== "REVOKED" && !k.invite.childDeviceUsedAt ? k.invite.code : <span className="text-ink/30">{k.invite?.code ?? "—"}</span>}</td>
                  <td>{k.invite ? STATUS[k.invite.status] : "—"}{k.invite && k.invite.failedAttempts > 0 && k.invite.status === "ACTIVE" && <span className="ms-1 text-xs text-rose-600">({k.invite.failedAttempts} שגויים)</span>}</td>
                  <td>{k.invite?.status !== "USED" ? <span className="text-ink/40">—</span> : k.invite.childDeviceUsedAt ? "📱 מחובר (2/2)" : "ממתין (1/2)"}</td>
                  <td>
                    <div className="flex gap-1">
                      {k.invite?.childDeviceUsedAt && <form action={resetChildDeviceAdminAction}><input type="hidden" name="childId" value={k.id} /><ConfirmButton message="לנתק את מכשיר הילד/ה ולאפשר חיבור מחדש עם הקוד?" className="chip cursor-pointer">איפוס מכשיר</ConfirmButton></form>}
                      {!k.parentId && <form action={regenerateInviteAction}><input type="hidden" name="childId" value={k.id} /><ConfirmButton message="ליצור קוד חדש? הקוד הישן יפסיק לעבוד." className="chip cursor-pointer">🔄 קוד חדש</ConfirmButton></form>}
                      {k.invite?.status === "ACTIVE" && <form action={revokeInviteAction}><input type="hidden" name="id" value={k.invite.id} /><ConfirmButton message="לבטל את הקוד?" className="chip cursor-pointer text-rose-600">ביטול</ConfirmButton></form>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {/* Printable invite cards (only this part prints) */}
      <div className="hidden grid-cols-2 gap-3 print:grid">
        {open.map((k) => (
          <div key={k.id} className="break-inside-avoid rounded-2xl border-2 border-dashed border-ink/50 p-4 text-center">
            <GrapeMark size={48} className="mx-auto" />
            <p className="font-display text-xl font-bold">{room.appNameHe}</p>
            <p className="text-sm">{room.slogan}</p>
            <p className="mt-2">הזמנה אישית להורי <b>{k.firstName}</b></p>
            <p dir="ltr" className="my-1 font-mono text-2xl font-bold tracking-widest">{k.invite!.code}</p>
            <p className="text-xs">נכנסים ל־<span dir="ltr">{site}</span> ← ״יש לי קוד הזמנה״. הקוד עובד פעמיים: להורה, ואחר כך למכשיר של הילד/ה. הקוד אישי — נא לא להעביר.</p>
          </div>
        ))}
      </div>
    </div>
  );
}

import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { toDateInput } from "@/lib/dates";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { addChildAction, bulkImportAction, linkToMeAction, removeChildAction, setHeroAction, toggleGalleryChildAction, updateChildAction } from "../actions";

export const metadata = { title: "תלמידים" };
const STEP_HE = ["הוזמן/ה", "נוצר חשבון", "ניתנה הסכמה", "תמונה", "פרופיל", "✅ בפנים"];

export default async function StudentsPage() {
  const auth = await requireZone("admin");
  const room = await getClassRoom();
  const kids = await prisma.childProfile.findMany({
    where: { classRoomId: room.id }, orderBy: [{ seatIndex: "asc" }],
    include: { invite: true, parent: { include: { user: { select: { displayName: true, email: true, id: true } } } }, _count: { select: { photos: true } } },
  });
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🧒 רשימת הכיתה ({kids.length})</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="➕ הוספת תלמיד/ה">
          <ActionForm action={addChildAction} submit="הוספה" resetOnOk>
            <div className="grid grid-cols-2 gap-2">
              <input name="firstName" required maxLength={40} placeholder="שם פרטי" aria-label="שם פרטי" className="field" />
              <input name="lastName" maxLength={40} placeholder="שם משפחה (למנהל בלבד)" aria-label="שם משפחה" className="field" />
            </div>
          </ActionForm>
        </Panel>
        <Panel title="📋 ייבוא רשימה שלמה">
          <ActionForm action={bulkImportAction} submit="ייבוא + יצירת קודי הזמנה" resetOnOk>
            <textarea name="roster" rows={4} required placeholder={"שורה לכל ילד/ה:\nשם משפחה, שם פרטי\nאו רק שם פרטי"} className="field text-base" />
            <p className="text-xs text-ink/55">אפשר להדביק ישירות מאקסל (שם משפחה ואז שם פרטי). שם המשפחה גלוי רק למנהל; ילדים והורים רואים שמות פרטיים בלבד.</p>
          </ActionForm>
        </Panel>
      </div>
      <Panel>
        <div className="overflow-x-auto">
          <table className="table-admin min-w-[820px]">
            <thead><tr><th></th><th>שם פרטי / משפחה / יום הולדת</th><th>סטטוס</th><th>הורה</th><th>📷</th><th>גלריה</th><th>פעולות</th></tr></thead>
            <tbody>
              {kids.map((k) => {
                const isHero = room.heroChildId === k.id;
                return (
                  <tr key={k.id} className={isHero ? "bg-amber-50" : ""}>
                    <td className="w-12"><div className="relative"><ChildAvatar config={parseAvatarConfig(k.avatarConfig, k.id)} uniform={room} size={40} />{isHero && <span className="absolute -top-2 -right-1">👑</span>}</div></td>
                    <td>
                      <form action={updateChildAction} className="flex items-center gap-1">
                        <input type="hidden" name="id" value={k.id} />
                        <input name="firstName" defaultValue={k.firstName} required maxLength={40} aria-label="שם פרטי" className="w-24 rounded-lg border border-grape-200 px-2 py-1" />
                        <input name="lastName" defaultValue={k.lastName ?? ""} maxLength={40} aria-label="שם משפחה" className="w-28 rounded-lg border border-grape-200 px-2 py-1" />
                        <input name="birthday" type="date" defaultValue={toDateInput(k.birthday)} aria-label="יום הולדת" className="w-36 rounded-lg border border-grape-200 px-2 py-1" />
                        <button className="chip cursor-pointer" aria-label="שמירה">💾</button>
                      </form>
                    </td>
                    <td className="whitespace-nowrap">{STEP_HE[k.onboardingStep]}{k.isPlaceholder && <span className="ms-1 rounded bg-amber-100 px-1 text-xs">דוגמה</span>}</td>
                    <td className="text-xs">{k.parent ? <>{k.parent.user.displayName}<br /><span dir="ltr" className="text-ink/50">{k.parent.user.email}</span></> : <span className="text-ink/40">—</span>}</td>
                    <td>{k._count.photos > 0 ? <a href={`/api/files/photo/${k.id}`} target="_blank" className="underline">✅</a> : "—"}</td>
                    <td>
                      {k.sharedDisplay ? (
                        <form action={toggleGalleryChildAction}><input type="hidden" name="id" value={k.id} /><button className="chip cursor-pointer">{k.showInGallery ? "👁️ מוצג" : "מוסתר"}</button></form>
                      ) : <span className="text-xs text-ink/40" title="ההורה לא אישר הצגה משותפת">אין אישור</span>}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {!isHero && <form action={setHeroAction}><input type="hidden" name="id" value={k.id} /><button className="chip cursor-pointer">👑 גיבור</button></form>}
                        {!k.parentId && <form action={linkToMeAction}><input type="hidden" name="id" value={k.id} /><ConfirmButton message={`לקשר את ${k.firstName} לחשבון שלך כהורה? הפעולה מתעדת את הסכמתך כהורה.`} className="chip cursor-pointer">🔗 הילד/ה שלי</ConfirmButton></form>}
                        {k.parent?.user.id !== auth.userId && <form action={removeChildAction}><input type="hidden" name="id" value={k.id} /><ConfirmButton message={`להסיר את ${k.firstName} מהכיתה ולמחוק את כל המידע? אי אפשר לבטל.`} className="chip cursor-pointer text-rose-600">הסרה</ConfirmButton></form>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {kids.length === 0 && <p className="p-4 text-center text-ink/60">הרשימה ריקה. ייבאו את רשימת הכיתה למעלה.</p>}
      </Panel>
    </div>
  );
}

import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { formatHeDateTime } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { TeacherAvatar } from "@/components/avatar/TeacherAvatar";
import { createAdminAction, createTeacherAction, resetUserPasswordAction, setUserRoleAction, toggleUserDisabledAction, updateTeacherAction } from "../actions";

export const metadata = { title: "מורים" };

export default async function TeachersPage() {
  const auth = await requireZone("admin");
  const room = await getClassRoom();
  const [teachers, users] = await Promise.all([
    prisma.teacherProfile.findMany({ where: { classRoomId: room.id }, include: { user: true }, orderBy: { createdAt: "asc" } }),
    prisma.user.findMany({ orderBy: [{ role: "asc" }, { displayName: "asc" }], select: { id: true, displayName: true, email: true, role: true, disabled: true, lastLoginAt: true, isSuperAdmin: true } }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🧑‍🏫 מורים, מנהלים וחשבונות</h1>
      {auth.isSuperAdmin ? (
        <Panel title="👑 הרשאות ניהול (מנהל ראשי)">
          <p className="mb-3 text-sm text-ink/65">רק את/ה, כמנהל/ת ראשי/ת, יכול/ה להעניק או לבטל הרשאת ניהול. מנהל/ת רואה את כל נתוני הכיתה, כולל תמונות — העניקו רק למי שאתם סומכים עליו. אחרי שינוי תפקיד המשתמש יתבקש להתחבר מחדש.</p>
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h3 className="mb-2 font-semibold text-grape-800">שינוי תפקיד למשתמש קיים</h3>
              <ActionForm action={setUserRoleAction} submit="עדכון תפקיד" className="flex flex-col gap-2">
                <select name="userId" required className="field" aria-label="משתמש" defaultValue="">
                  <option value="" disabled>בחירת משתמש</option>
                  {users.filter((u) => u.id !== auth.userId && !u.isSuperAdmin).map((u) => <option key={u.id} value={u.id}>{u.displayName} · {u.email} ({{ ADMIN: "מנהל", TEACHER: "מורה", PARENT: "הורה", CHILD_VIEW: "" }[u.role]})</option>)}
                </select>
                <select name="role" className="field" aria-label="תפקיד" defaultValue="ADMIN">
                  <option value="ADMIN">מנהל/ת — גישה מלאה</option>
                  <option value="TEACHER">מורה</option>
                  <option value="PARENT">הורה (ביטול הרשאות צוות)</option>
                </select>
              </ActionForm>
            </div>
            <div>
              <h3 className="mb-2 font-semibold text-grape-800">חשבון מנהל חדש</h3>
              <ActionForm action={createAdminAction} submit="יצירת מנהל/ת" resetOnOk className="flex flex-col gap-2">
                <input name="name" required maxLength={60} placeholder="שם" className="field" />
                <input name="email" type="email" dir="ltr" required placeholder="email" className="field" />
                <input name="password" type="text" dir="ltr" required minLength={8} placeholder="סיסמה ראשונית (8+)" autoComplete="off" className="field" />
              </ActionForm>
            </div>
          </div>
        </Panel>
      ) : (
        <p className="rounded-2xl bg-grape-50 px-4 py-3 text-sm text-ink/70">👑 הענקת הרשאות ניהול אפשרית רק למנהל/ת הראשי/ת.</p>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="צוות הכיתה">
          {teachers.length === 0 && <p className="text-ink/60">עוד לא הוגדר/ה מורה.</p>}
          <ul className="flex flex-col gap-3">
            {teachers.map((t, i) => (
              <li key={t.id} className="flex items-center gap-3 rounded-2xl bg-grape-50 p-3">
                <TeacherAvatar size={56} style={t.avatarStyle} />
                <form action={updateTeacherAction} className="flex flex-1 flex-wrap items-center gap-1.5">
                  <input type="hidden" name="id" value={t.id} />
                  <input name="title" defaultValue={t.title} maxLength={20} aria-label="תואר" className="w-24 rounded-lg border border-grape-200 px-2 py-1" />
                  <input name="displayName" defaultValue={t.displayName} required maxLength={60} aria-label="שם" className="w-36 rounded-lg border border-grape-200 px-2 py-1" />
                  <button className="chip cursor-pointer">💾</button>
                  <span dir="ltr" className="w-full text-xs text-ink/50">{t.user.email}{i === 0 && " · מוצג/ת לילדים"}</span>
                </form>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="➕ חשבון מורה חדש">
          <ActionForm action={createTeacherAction} submit="יצירת חשבון" resetOnOk>
            <input name="name" required maxLength={60} placeholder="שם המורה (כפי שיוצג לילדים)" className="field" />
            <input name="email" type="email" dir="ltr" required placeholder="email" className="field" />
            <input name="password" type="text" dir="ltr" required minLength={8} placeholder="סיסמה ראשונית (8+)" autoComplete="off" className="field" />
          </ActionForm>
        </Panel>
      </div>
      <Panel title="👥 כל החשבונות">
        <div className="overflow-x-auto">
          <table className="table-admin">
            <thead><tr><th>שם</th><th>אימייל</th><th>תפקיד</th><th>כניסה אחרונה</th><th>פעולות</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.disabled ? "opacity-50" : ""}>
                  <td className="font-semibold">{u.displayName}</td>
                  <td dir="ltr" className="text-start text-xs">{u.email}</td>
                  <td>{u.isSuperAdmin ? "👑 מנהל ראשי" : { ADMIN: "מנהל", TEACHER: "מורה", PARENT: "הורה", CHILD_VIEW: "" }[u.role]}</td>
                  <td className="text-xs">{u.lastLoginAt ? formatHeDateTime(u.lastLoginAt) : "—"}</td>
                  <td>
                    {u.id !== auth.userId && !u.isSuperAdmin && (u.role !== "ADMIN" || auth.isSuperAdmin) && (
                      <form action={toggleUserDisabledAction}><input type="hidden" name="userId" value={u.id} /><button className="chip cursor-pointer">{u.disabled ? "הפעלה" : "השבתה"}</button></form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="🔑 איפוס סיסמה למשתמש">
        <ActionForm action={resetUserPasswordAction} submit="איפוס" resetOnOk className="flex flex-wrap items-end gap-2">
          <select name="userId" required className="field max-w-xs" aria-label="משתמש" defaultValue="">
            <option value="" disabled>בחירת משתמש</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.displayName} · {u.email}</option>)}
          </select>
          <input name="password" type="text" dir="ltr" required minLength={8} placeholder="סיסמה חדשה" autoComplete="off" className="field max-w-xs" />
        </ActionForm>
      </Panel>
    </div>
  );
}

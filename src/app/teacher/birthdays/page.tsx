import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { upcomingBirthdays } from "@/lib/services/stats";
import { formatHeDate } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { ReadOnlyNote } from "@/components/staff/ReadOnlyNote";
import { deleteCelebrationAction, saveCelebrationAction } from "../actions";

export const metadata = { title: "ימי הולדת וחגיגות" };

export default async function BirthdayPlanner() {
  const auth = await requireZone("teacher");
  const caps = await getTeacherCaps(auth.role);
  const room = await getClassRoom();
  const [kids, upcoming, events] = await Promise.all([
    prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
    upcomingBirthdays(room.id, 366),
    prisma.birthdayEvent.findMany({ where: { classRoomId: room.id }, orderBy: { date: "asc" }, include: { child: { select: { firstName: true } } } }),
  ]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        {!caps.celebrations && <ReadOnlyNote what="לוח החגיגות" />}
        {caps.celebrations && <Panel title="🎉 תכנון חגיגה כיתתית">
          <ActionForm action={saveCelebrationAction} submit="הוספה ללוח" submitClass="btn3d btn-candy btn-sm self-start" resetOnOk>
            <div><label className="label" htmlFor="title">כותרת</label><input id="title" name="title" required maxLength={80} placeholder="חוגגים יום הולדת ל…" className="field" /></div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div><label className="label" htmlFor="date">תאריך</label><input id="date" name="date" type="date" required className="field" /></div>
              <div>
                <label className="label" htmlFor="childId">ילד/ת יום ההולדת (לא חובה)</label>
                <select id="childId" name="childId" className="field"><option value="">חגיגה כללית</option>{kids.map((k) => <option key={k.id} value={k.id}>{k.firstName}{k.lastName ? ` ${k.lastName[0]}׳` : ""}</option>)}</select>
              </div>
            </div>
            <div><label className="label" htmlFor="message">הודעה לכיתה</label><textarea id="message" name="message" maxLength={400} rows={2} placeholder="מה מביאים? מה מתוכנן?" className="field" /></div>
          </ActionForm>
        </Panel>}
        <Panel title="🗓️ חגיגות בלוח">
          {events.length === 0 ? <p className="text-ink/60">עוד לא נקבעו חגיגות.</p> : (
            <ul className="flex flex-col gap-2">
              {events.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-2 rounded-2xl border border-grape-100 p-3">
                  <div><b>{formatHeDate(e.date, true)} · {e.title}</b>{e.child && <span className="text-ink/60"> ({e.child.firstName})</span>}<p className="text-sm text-ink/70">{e.message}</p></div>
                  {caps.celebrations && <form action={deleteCelebrationAction}><input type="hidden" name="id" value={e.id} /><ConfirmButton message="למחוק את החגיגה?" className="chip cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="🎂 ימי ההולדת של הכיתה">
        {upcoming.length === 0 ? <p className="text-ink/60">תאריכי יום הולדת מתווספים על ידי ההורים או מנהל הכיתה.</p> : (
          <ul className="flex flex-col gap-1.5">
            {upcoming.map((b) => (
              <li key={b.id} className="flex justify-between rounded-xl bg-grape-50 px-3 py-1.5"><b>🎈 {b.firstName}</b><span className="text-ink/70">{formatHeDate(b.birthday)} · {b.inDays === 0 ? "היום! 🎉" : `בעוד ${b.inDays} ימים`}</span></li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-ink/55">ביום ההולדת האפליקציה מציגה לילד/ה מסך חגיגי עם קונפטי והישג ״יום הולדת שמח״.</p>
      </Panel>
    </div>
  );
}

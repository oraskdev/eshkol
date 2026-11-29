import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { formatHeDate } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { ReadOnlyNote } from "@/components/staff/ReadOnlyNote";
import { deleteAnnouncementAction, saveAnnouncementAction } from "../actions";

export const metadata = { title: "הודעות" };
const AUD: Record<string, string> = { ALL: "לכולם", PARENTS: "להורים בלבד", CHILDREN: "לילדים בלבד" };

export default async function AnnouncementsPage() {
  const auth = await requireZone("teacher");
  const caps = await getTeacherCaps(auth.role);
  const room = await getClassRoom();
  const list = await prisma.announcement.findMany({ where: { classRoomId: room.id }, orderBy: { publishedAt: "desc" }, take: 40 });
  return (
    <div className={caps.announcements ? "grid gap-4 lg:grid-cols-2" : "flex flex-col gap-4"}>
      {!caps.announcements && <ReadOnlyNote what="ההודעות" />}
      {caps.announcements && <Panel title="📣 הודעה חדשה">
        <ActionForm action={saveAnnouncementAction} submit="פרסום" resetOnOk>
          <div className="grid grid-cols-[5rem_1fr] gap-2">
            <div><label className="label" htmlFor="emoji">אימוג׳י</label><input id="emoji" name="emoji" defaultValue="📣" maxLength={8} className="field text-center" /></div>
            <div><label className="label" htmlFor="title">כותרת</label><input id="title" name="title" required maxLength={80} placeholder="למשל: מחר מביאים פריט כחול" className="field" /></div>
          </div>
          <div><label className="label" htmlFor="body">תוכן ההודעה</label><textarea id="body" name="body" required maxLength={800} rows={4} className="field" /></div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="audience">למי?</label>
              <select id="audience" name="audience" className="field">{Object.entries(AUD).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </div>
            <div><label className="label" htmlFor="expiresAt">להציג עד (לא חובה)</label><input id="expiresAt" name="expiresAt" type="date" className="field" /></div>
          </div>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="pinned" className="size-5" /> 📌 להצמיד לראש הרשימה</label>
        </ActionForm>
      </Panel>}
      <Panel title="🗂️ הודעות שפורסמו">
        {list.length === 0 ? <p className="text-ink/60">עוד אין הודעות.</p> : (
          <ul className="flex flex-col gap-2">
            {list.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-2 rounded-2xl border border-grape-100 p-3">
                <div>
                  <b>{n.pinned && "📌 "}{n.emoji} {n.title}</b>
                  <p className="whitespace-pre-line text-sm text-ink/70">{n.body}</p>
                  <p className="mt-1 text-xs text-ink/50">{AUD[n.audience]} · {formatHeDate(n.publishedAt)}{n.expiresAt ? ` · עד ${formatHeDate(n.expiresAt)}` : ""}</p>
                </div>
                {caps.announcements && <form action={deleteAnnouncementAction}><input type="hidden" name="id" value={n.id} /><ConfirmButton message="למחוק את ההודעה?" className="chip cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

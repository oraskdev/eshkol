import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { upcomingBirthdays } from "@/lib/services/stats";
import { formatHeDate } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { TeacherAvatar } from "@/components/avatar/TeacherAvatar";
import { ActionForm } from "@/components/ui/ActionForm";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { ReadOnlyNote } from "@/components/staff/ReadOnlyNote";
import { updateGreetingAction } from "./actions";

export const metadata = { title: "לוח המורה" };

export default async function TeacherHome() {
  const auth = await requireZone("teacher");
  const room = await getClassRoom();
  const caps = await getTeacherCaps(auth.role);
  const weekAgo = new Date(Date.now() - 7 * 864e5);
  const [kids, joined, activeWeek, gamesWeek, storiesWeek, missions, birthdays] = await Promise.all([
    prisma.childProfile.count({ where: { classRoomId: room.id } }),
    prisma.childProfile.count({ where: { classRoomId: room.id, onboardingStep: { gte: 5 } } }),
    prisma.childProfile.count({ where: { classRoomId: room.id, lastActiveDate: { gte: weekAgo } } }),
    prisma.gameSession.count({ where: { child: { classRoomId: room.id }, createdAt: { gte: weekAgo } } }),
    prisma.storyView.count({ where: { child: { classRoomId: room.id }, createdAt: { gte: weekAgo } } }),
    prisma.mission.findMany({ where: { classRoomId: room.id, isPublished: true }, orderBy: { startsAt: "desc" }, take: 4, include: { _count: { select: { completions: true } } } }),
    upcomingBirthdays(room.id, 30),
  ]);
  const me = auth.teacherProfileId ? await prisma.teacherProfile.findUnique({ where: { id: auth.teacherProfileId } }) : room.teachers[0];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <TeacherAvatar size={72} style={me?.avatarStyle ?? 0} />
        <div>
          <h1 className="text-3xl font-bold text-grape-800">שלום {auth.displayName} 👋</h1>
          <p className="text-ink/65">כיתה {room.className} · {joined} מתוך {kids} משפחות הצטרפו</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric emoji="🧒" label="ילדים פעילים השבוע" value={activeWeek} hint={`מתוך ${joined} שהצטרפו`} />
        <Metric emoji="🎮" label="משחקים השבוע" value={gamesWeek} />
        <Metric emoji="📖" label="סיפורים שנקראו השבוע" value={storiesWeek} />
        <Metric emoji="🎂" label="ימי הולדת בחודש הקרוב" value={birthdays.length} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="🎯 המשימות הפעילות">
          {missions.length ? (
            <ul className="flex flex-col gap-2">
              {missions.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 rounded-2xl bg-grape-50 p-3">
                  <span><b>{m.emoji} {m.title}</b><br /><span className="text-sm text-ink/60">{m._count.completions} ילדים השלימו</span></span>
                  {caps.missions && <Link href={`/teacher/missions?edit=${m.id}`} className="chip">עריכה</Link>}
                </li>
              ))}
            </ul>
          ) : <p className="text-ink/60">עוד אין משימות.</p>}
          <Link href="/teacher/missions" className="btn3d btn-sm mt-3">{caps.missions ? "+ משימה חדשה" : "לכל המשימות"}</Link>
        </Panel>
        <Panel title="🎂 ימי הולדת קרובים">
          {birthdays.length ? (
            <ul className="flex flex-col gap-1.5">
              {birthdays.map((b) => <li key={b.id}>🎈 <b>{b.firstName}</b> — {formatHeDate(b.birthday)} ({b.inDays === 0 ? "היום!" : `בעוד ${b.inDays} ימים`})</li>)}
            </ul>
          ) : <p className="text-ink/60">אין ימי הולדת בחודש הקרוב.</p>}
          <Link href="/teacher/birthdays" className="btn3d btn-candy btn-sm mt-3">{caps.celebrations ? "תכנון חגיגה" : "לוח החגיגות"}</Link>
        </Panel>
      </div>
      {me && !caps.profile && (
        <Panel title="🪄 הדמות שלי בעולם הילדים">
          <div className="flex items-center gap-3"><TeacherAvatar size={72} style={me.avatarStyle} /><p className="rounded-2xl bg-grape-50 px-3 py-2 font-display text-lg">״{me.greeting}״</p></div>
          <div className="mt-3"><ReadOnlyNote what="הדמות ומשפט הפתיחה" /></div>
        </Panel>
      )}
      {me && caps.profile && (
        <Panel title="🪄 הדמות שלי בעולם הילדים">
          <ActionForm action={updateGreetingAction} submit="שמירה">
            <label className="label" htmlFor="greeting">משפט הפתיחה שלי על הלוח</label>
            <input id="greeting" name="greeting" defaultValue={me.greeting} maxLength={160} className="field" />
            <fieldset>
              <legend className="label">סגנון הדמות</legend>
              <div className="flex gap-3">
                {[0, 1, 2, 3].map((s) => (
                  <label key={s} className="cursor-pointer rounded-2xl border-2 border-grape-100 p-1 has-checked:border-grape-500 has-checked:bg-grape-50">
                    <input type="radio" name="avatarStyle" value={s} defaultChecked={me.avatarStyle === s} className="sr-only" />
                    <TeacherAvatar size={64} style={s} />
                  </label>
                ))}
              </div>
            </fieldset>
          </ActionForm>
        </Panel>
      )}
    </div>
  );
}

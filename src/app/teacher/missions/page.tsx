import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { GAMES } from "@/lib/games/registry";
import { formatHeDate, toDateInput } from "@/lib/dates";
import { Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { ConfirmButton } from "@/components/ui/forms";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { ReadOnlyNote } from "@/components/staff/ReadOnlyNote";
import { deleteMissionAction, saveMissionAction } from "../actions";

export const metadata = { title: "משימות" };

const TYPE_HE: Record<string, string> = { GENERAL: "משימה כללית", GAME: "משחק באפליקציה", STORY: "קריאת סיפור", REAL_WORLD: "משימה בעולם האמיתי" };

export default async function MissionsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const auth = await requireZone("teacher");
  const caps = await getTeacherCaps(auth.role);
  const room = await getClassRoom();
  const { edit } = await searchParams;
  const [missions, kids] = await Promise.all([
    prisma.mission.findMany({ where: { classRoomId: room.id }, orderBy: { startsAt: "desc" }, include: { _count: { select: { completions: true } } } }),
    prisma.childProfile.count({ where: { classRoomId: room.id, onboardingStep: { gte: 5 } } }),
  ]);
  const editing = edit && caps.missions ? missions.find((m) => m.id === edit) : undefined;
  return (
    <div className={caps.missions ? "grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" : "flex flex-col gap-4"}>
      {!caps.missions && <ReadOnlyNote what="המשימות" />}
      {caps.missions && <Panel title={editing ? "✏️ עריכת משימה" : "➕ משימה חדשה"}>
        <ActionForm key={editing?.id ?? "new"} action={saveMissionAction} submit={editing ? "שמירת השינויים" : "פרסום המשימה"} resetOnOk={!editing}>
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid grid-cols-[5rem_1fr] gap-2">
            <div><label className="label" htmlFor="emoji">אימוג׳י</label><input id="emoji" name="emoji" defaultValue={editing?.emoji ?? "⭐"} maxLength={8} className="field text-center" /></div>
            <div><label className="label" htmlFor="title">כותרת</label><input id="title" name="title" required maxLength={80} defaultValue={editing?.title} placeholder="למשל: מתרגלים את האות א׳" className="field" /></div>
          </div>
          <div><label className="label" htmlFor="description">מה עושים?</label><textarea id="description" name="description" required maxLength={400} rows={3} defaultValue={editing?.description} className="field" /></div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="type">סוג המשימה</label>
              <select id="type" name="type" defaultValue={editing?.type ?? "GENERAL"} className="field">
                {Object.entries(TYPE_HE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="gameSlug">משחק (לסוג ״משחק״)</label>
              <select id="gameSlug" name="gameSlug" defaultValue={editing?.gameSlug ?? ""} className="field">
                <option value="">—</option>
                {GAMES.filter((g) => g.playable).map((g) => <option key={g.slug} value={g.slug}>{g.emoji} {g.titleHe} · {g.skillHe}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div><label className="label" htmlFor="rewardStars">⭐ כוכבים</label><input id="rewardStars" name="rewardStars" type="number" min={0} max={5} defaultValue={editing?.rewardStars ?? 2} className="field" /></div>
            <div><label className="label" htmlFor="rewardCoins">🪙 מטבעות</label><input id="rewardCoins" name="rewardCoins" type="number" min={0} max={50} defaultValue={editing?.rewardCoins ?? 10} className="field" /></div>
            <div><label className="label" htmlFor="endsAt">עד תאריך</label><input id="endsAt" name="endsAt" type="date" defaultValue={toDateInput(editing?.endsAt)} className="field" /></div>
          </div>
          <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="isPublished" defaultChecked={editing?.isPublished ?? true} className="size-5" /> מוצג לילדים</label>
        </ActionForm>
        {editing && <Link href="/teacher/missions" className="mt-2 inline-block text-sm underline">ביטול עריכה</Link>}
        <p className="mt-3 text-xs text-ink/55">משימות מסוג ״משחק״ ו״סיפור״ מסומנות אוטומטית כשהילד/ה משחק/ת או קורא/ת. בשאר המשימות הילד/ה לוחץ/ת ״עשיתי!״.</p>
      </Panel>}
      <Panel title="📋 כל המשימות">
        {missions.length === 0 ? <p className="text-ink/60">עוד אין משימות.</p> : (
          <ul className="flex flex-col gap-2">
            {missions.map((m) => (
              <li key={m.id} className="rounded-2xl border border-grape-100 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <b>{m.emoji} {m.title}</b> {!m.isPublished && <span className="chip bg-amber-100 text-xs">טיוטה</span>}
                    <p className="text-sm text-ink/70">{m.description}</p>
                    <p className="mt-1 text-xs text-ink/50">{TYPE_HE[m.type]} · {m._count.completions}/{kids} השלימו{m.endsAt ? ` · עד ${formatHeDate(m.endsAt)}` : ""}</p>
                  </div>
                  {caps.missions && <div className="flex shrink-0 flex-col gap-1">
                    <Link href={`/teacher/missions?edit=${m.id}`} className="chip">עריכה</Link>
                    <form action={deleteMissionAction}><input type="hidden" name="id" value={m.id} /><ConfirmButton message="למחוק את המשימה?" className="chip cursor-pointer text-rose-600">מחיקה</ConfirmButton></form>
                  </div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

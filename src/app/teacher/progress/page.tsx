import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { gamesBreakdown } from "@/lib/services/stats";
import { getGame } from "@/lib/games/registry";
import { ACHIEVEMENTS } from "@/lib/achievements";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { ActionForm } from "@/components/ui/ActionForm";
import { getTeacherCaps } from "@/lib/teacher-caps-server";
import { ReadOnlyNote } from "@/components/staff/ReadOnlyNote";
import { awardBadgeAction } from "../actions";

export const metadata = { title: "התקדמות הכיתה" };

export default async function ProgressPage() {
  const auth = await requireZone("teacher");
  const caps = await getTeacherCaps(auth.role);
  const room = await getClassRoom();
  const [kids, breakdown, totals] = await Promise.all([
    prisma.childProfile.findMany({
      where: { classRoomId: room.id }, orderBy: { firstName: "asc" },
      select: { id: true, firstName: true, lastName: true, onboardingStep: true, stars: true, lastActiveDate: true, _count: { select: { gameSessions: true, missionsDone: true, storyViews: true, achievements: true } } },
    }),
    gamesBreakdown(room.id),
    prisma.childProfile.aggregate({ where: { classRoomId: room.id }, _sum: { stars: true } }),
  ]);
  const joined = kids.filter((k) => k.onboardingStep >= 5);
  const max = Math.max(1, ...breakdown.map((b) => b.count));
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric emoji="🧒" label="הצטרפו" value={`${joined.length}/${kids.length}`} />
        <Metric emoji="⭐" label="כוכבים לכל הכיתה" value={totals._sum.stars ?? 0} />
        <Metric emoji="🎮" label="משחקים (סה״כ)" value={kids.reduce((s, k) => s + k._count.gameSessions, 0)} />
        <Metric emoji="✅" label="משימות שהושלמו" value={kids.reduce((s, k) => s + k._count.missionsDone, 0)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-4">
          <Panel title="🎮 מה משחקים השבוע?">
            {breakdown.length === 0 ? <p className="text-ink/60">עוד אין נתונים השבוע.</p> : (
              <ul className="flex flex-col gap-2">
                {breakdown.map((b) => {
                  const g = getGame(b.slug);
                  return (
                    <li key={b.slug}>
                      <div className="flex justify-between text-sm font-semibold"><span>{g?.emoji} {g?.titleHe} <span className="font-normal text-ink/50">· {g?.skillHe}</span></span><span>{b.count}</span></div>
                      <div className="h-2.5 rounded-full bg-grape-100"><div className="h-full rounded-full bg-grape-500" style={{ width: `${(b.count / max) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          {caps.badges && <Panel title="🌟 מילה טובה — הענקת הישג">
            <ActionForm action={awardBadgeAction} submit="הענקה 🌟" submitClass="btn3d btn-sun btn-sm self-start">
              <select name="childId" required className="field" aria-label="תלמיד/ה" defaultValue="">
                <option value="" disabled>בחירת תלמיד/ה</option>
                {joined.map((k) => <option key={k.id} value={k.id}>{k.firstName}{k.lastName ? ` ${k.lastName[0]}׳` : ""}</option>)}
              </select>
              <select name="key" className="field" aria-label="הישג">{ACHIEVEMENTS.filter((a) => a.isManual).map((a) => <option key={a.key} value={a.key}>{a.emoji} {a.titleHe}</option>)}</select>
            </ActionForm>
          </Panel>}
        </div>
        <Panel title="📋 מבט על הכיתה (לפי א״ב, לא דירוג)">
          <div className="overflow-x-auto">
            <table className="table-admin">
              <thead><tr><th>שם</th><th>⭐</th><th>🎮</th><th>✅</th><th>📖</th><th>🏅</th><th>פעילות</th></tr></thead>
              <tbody>
                {kids.map((k) => (
                  <tr key={k.id} className={k.onboardingStep < 5 ? "text-ink/40" : ""}>
                    <td className="font-semibold">{k.firstName}{k.lastName ? ` ${k.lastName[0]}׳` : ""}</td>
                    <td>{k.stars}</td><td>{k._count.gameSessions}</td><td>{k._count.missionsDone}</td><td>{k._count.storyViews}</td><td>{k._count.achievements}</td>
                    <td className="text-xs">{k.onboardingStep < 5 ? "טרם הצטרף/ה" : k.lastActiveDate ? new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", timeZone: "UTC" }).format(k.lastActiveDate) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-ink/55">הנתונים גלויים לצוות בלבד. לילדים ולהורים לא מוצגת שום השוואה בין ילדים.</p>
        </Panel>
      </div>
    </div>
  );
}

import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { adminOverview, dailyActivity, gamesBreakdown } from "@/lib/services/stats";
import { getGame } from "@/lib/games/registry";
import { formatHeDateTime } from "@/lib/dates";
import { Metric, Panel } from "@/components/staff/StaffShell";

export const metadata = { title: "נתונים ומשתמשים" };
export const dynamic = "force-dynamic";

const SERIES = [
  { type: "LOGIN", label: "כניסות", color: "#7c3aed" },
  { type: "GAME_PLAYED", label: "משחקים", color: "#35b8ff" },
  { type: "STORY_OPENED", label: "סיפורים", color: "#ff5fa2" },
  { type: "MISSION_COMPLETED", label: "משימות", color: "#2fcf6f" },
];
const ROLE_HE: Record<string, string> = { ADMIN: "מנהל", TEACHER: "מורה", PARENT: "הורה / ילד" };

export default async function AnalyticsPage() {
  await requireZone("admin");
  const room = await getClassRoom();
  const [o, daily, games, recent] = await Promise.all([
    adminOverview(room.id),
    dailyActivity(room.id),
    gamesBreakdown(room.id),
    prisma.user.findMany({ where: { lastSeenAt: { not: null } }, orderBy: { lastSeenAt: "desc" }, take: 12, select: { id: true, displayName: true, role: true, lastSeenAt: true } }),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5);
    return d.toISOString().slice(0, 10);
  });
  const count = (day: string, type: string) => daily.filter((r) => r.day.toISOString().slice(0, 10) === day && r.type === type).reduce((n, r) => n + r.n, 0);
  const peak = Math.max(1, ...days.flatMap((d) => SERIES.map((s) => count(d, s.type))));
  const gmax = Math.max(1, ...games.map((g) => g.count));
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">📈 נתונים ומשתמשים</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Metric emoji="🔑" label="כניסות (סה״כ)" value={o.logins} />
        <Metric emoji="🟢" label="מחוברים עכשיו" value={o.activeNow.length} hint="5 הדקות האחרונות" />
        <Metric emoji="☀️" label="פעילים היום" value={o.activeToday} />
        <Metric emoji="📅" label="פעילים השבוע" value={o.activeWeek} />
        <Metric emoji="🎮" label="משחקים השבוע" value={o.gamesWeek} />
      </div>
      <Panel title="פעילות ב־14 הימים האחרונים">
        <div className="mb-2 flex flex-wrap gap-3 text-sm">{SERIES.map((s) => <span key={s.type} className="flex items-center gap-1"><i className="inline-block size-3 rounded" style={{ background: s.color }} />{s.label}</span>)}</div>
        <div className="flex h-48 items-end gap-1.5" dir="ltr" role="img" aria-label="גרף פעילות יומי">
          {days.map((d) => (
            <div key={d} className="flex h-full flex-1 flex-col justify-end">
              <div className="flex h-full items-end gap-px">
                {SERIES.map((s) => {
                  const v = count(d, s.type);
                  return <div key={s.type} title={`${s.label}: ${v}`} className="flex-1 rounded-t" style={{ height: `${(v / peak) * 100}%`, minHeight: v ? 3 : 0, background: s.color }} />;
                })}
              </div>
              <span className="mt-1 text-center text-[0.6rem] text-ink/50">{d.slice(8)}/{d.slice(5, 7)}</span>
            </div>
          ))}
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="🎮 משחקים פופולריים השבוע">
          {games.length === 0 ? <p className="text-ink/60">עוד אין נתונים.</p> : (
            <ul className="flex flex-col gap-2">
              {games.map((g) => (
                <li key={g.slug}>
                  <div className="flex justify-between text-sm font-semibold"><span>{getGame(g.slug)?.emoji} {getGame(g.slug)?.titleHe}</span><span>{g.count}</span></div>
                  <div className="h-2.5 rounded-full bg-grape-100"><div className="h-full rounded-full bg-sky2" style={{ width: `${(g.count / gmax) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="👥 נראו לאחרונה">
          <ul className="flex flex-col gap-1.5">
            {recent.map((u) => {
              const live = u.lastSeenAt && Date.now() - u.lastSeenAt.getTime() < 5 * 60_000;
              return <li key={u.id} className="flex items-center justify-between"><span className="flex items-center gap-2"><i className={`inline-block size-2.5 rounded-full ${live ? "bg-leaf" : "bg-ink/20"}`} />{u.displayName} <span className="text-xs text-ink/50">({ROLE_HE[u.role]})</span></span><span className="text-xs text-ink/55">{u.lastSeenAt && formatHeDateTime(u.lastSeenAt)}</span></li>;
            })}
          </ul>
          <p className="mt-2 text-xs text-ink/50">הנתונים פנימיים בלבד — בלי כלי מעקב של צד שלישי.</p>
        </Panel>
      </div>
    </div>
  );
}

import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom } from "@/lib/classroom";
import { adminOverview, upcomingBirthdays } from "@/lib/services/stats";
import { aiEnabled } from "@/lib/ai/client";
import { formatHeDate } from "@/lib/dates";
import { childName } from "@/lib/display";
import { Metric, Panel } from "@/components/staff/StaffShell";
import { HeroFigure } from "@/components/world/HeroFigure";

export const metadata = { title: "לוח בקרה" };
const ROLE_HE: Record<string, string> = { ADMIN: "מנהל", TEACHER: "מורה", PARENT: "הורה" };

export default async function AdminHome({searchParams}:{searchParams:Promise<{view?:string}>}) {
  const auth=await requireZone("admin");
  if(auth.isSuperAdmin && (await searchParams).view!=="classroom")redirect("/admin/growth");
  const room = await getClassRoom();
  const [o, birthdays, steps] = await Promise.all([
    adminOverview(room.id),
    upcomingBirthdays(room.id, 30),
    prisma.childProfile.groupBy({ by: ["onboardingStep"], where: { classRoomId: room.id }, _count: true }),
  ]);
  const done = steps.find((s) => s.onboardingStep === 5)?._count ?? 0;
  const inProgress = steps.filter((s) => s.onboardingStep > 0 && s.onboardingStep < 5).reduce((n, s) => n + s._count, 0);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-grape-800">📊 לוח בקרה · {room.appNameHe}</h1>
          <p className="text-ink/60">{room.schoolName} {room.city} · כיתה {room.className} {room.schoolYear && `· ${room.schoolYear}`}</p>
        </div>
        <div className="flex items-center gap-2 rounded-3xl bg-white p-2 pe-4 shadow-soft">
          <HeroFigure hero={room.heroChild} hasImage={!!room.heroImageKey} uniform={room} size={52} />
          <span className="text-sm"><b>{room.heroTitle}</b><br />{room.heroChild ? childName(room.heroChild) : <Link prefetch={false} href="/admin/settings" className="underline">לא נבחר</Link>}</span>
        </div>
      </div>
      {o.pendingDeletions > 0 && (
        <Link prefetch={false} href="/admin/privacy" className="rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 font-semibold text-rose-700">🛡️ {o.pendingDeletions} בקשות מחיקה ממתינות לטיפול ←</Link>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric emoji="🎟️" label="הוזמנו" value={o.invited} hint="ילדים ברשימת הכיתה" />
        <Metric emoji="👨‍👩‍👧" label="הורים פעילים" value={o.onboarded} hint={`${done} סיימו הרשמה · ${inProgress} באמצע`} />
        <Metric emoji="🧒" label="ילדים פעילים השבוע" value={o.activeChildren} />
        <Metric emoji="🖼️" label="תמונות שהועלו" value={o.photos} />
        <Metric emoji="🎮" label="משחקים השבוע" value={o.gamesWeek} />
        <Metric emoji="📖" label="סיפורים שנפתחו השבוע" value={o.storiesWeek} />
        <Metric emoji="✅" label="משימות שהושלמו" value={o.missionsDone} />
        <Metric emoji="✨" label="קריאות AI" value={o.aiCalls} hint={aiEnabled() ? "AI פעיל" : "AI כבוי (אין מפתח)"} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel title="🟢 מחוברים עכשיו">
          {o.activeNow.length === 0 ? <p className="text-ink/60">אף אחד לא מחובר ברגע זה.</p> : (
            <ul className="flex flex-col gap-1.5">
              {o.activeNow.map((u) => <li key={u.id} className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-leaf" /> {u.displayName} <span className="text-xs text-ink/50">({ROLE_HE[u.role]})</span></li>)}
            </ul>
          )}
          <p className="mt-2 text-xs text-ink/50">פעילים היום: {o.activeToday} · השבוע: {o.activeWeek} · כניסות סה״כ: {o.logins}</p>
        </Panel>
        <Panel title="🎂 ימי הולדת קרובים">
          {birthdays.length === 0 ? <p className="text-ink/60">אין ימי הולדת בחודש הקרוב.</p> : (
            <ul className="flex flex-col gap-1">{birthdays.map((b) => <li key={b.id}>🎈 <b>{b.firstName}</b> · {formatHeDate(b.birthday)} ({b.inDays === 0 ? "היום" : `עוד ${b.inDays} ימים`})</li>)}</ul>
          )}
        </Panel>
        <Panel title="⚡ פעולות מהירות">
          <div className="flex flex-col gap-2">
            <Link prefetch={false} href="/admin/students" className="btn3d btn-sm">🧒 ייבוא רשימת תלמידים</Link>
            <Link prefetch={false} href="/admin/invites" className="btn3d btn-sun btn-sm">🎟️ הדפסת קודי הזמנה</Link>
            <Link prefetch={false} href="/admin/content" className="btn3d btn-sky btn-sm">📚 סיפור חדש</Link>
            <Link prefetch={false} href="/teacher/missions" className="btn3d btn-leaf btn-sm">🎯 משימה חדשה</Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}

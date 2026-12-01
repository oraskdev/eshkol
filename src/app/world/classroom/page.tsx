import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { openMissions } from "@/lib/world-data";
import { childName, visibleAvatar } from "@/lib/display";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { TeacherAvatar } from "@/components/avatar/TeacherAvatar";
import { HeroFigure } from "@/components/world/HeroFigure";

export const metadata = { title: "הכיתה" };

export default async function ClassroomPage() {
  const { auth, room, child } = await getWorldContext();
  const staff = auth.role !== "PARENT";
  const [kids, missions, sharedBadges] = await Promise.all([
    prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: [{ seatIndex: "asc" }, { firstName: "asc" }], select: { id: true, firstName: true, nickname: true, avatarConfig: true, sharedDisplay: true } }),
    openMissions(room.id, child.id),
    prisma.childAchievement.findMany({
      where: { child: { classRoomId: child.classRoomId }, sharedWithClass: true, achievement: { isCertificate: false } },
      select: { id: true, child: { select: { firstName: true, nickname: true } }, achievement: { select: { titleHe: true, emoji: true } } },
      orderBy: [{ awardedAt: "desc" }, { id: "asc" }],
    }),
  ]);
  const teacher = room.teachers[0];
  const mission = missions.find((m) => !m.done) ?? missions[0];
  const heroId = room.heroChildId;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-3xl font-bold text-grape-800">🏫 כיתה {room.className}</h1>

      {/* The front of the classroom: board + teacher */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-100 to-amber-200 p-4 shadow-pop">
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-amber-700/30 to-amber-800/50" />
        <div className="relative flex items-end gap-3">
          <div className="flex shrink-0 flex-col items-center">
            <TeacherAvatar size={104} style={teacher?.avatarStyle ?? 0} className="animate-float drop-shadow-xl" />
            <span className="chip -mt-2 bg-grape-500 text-white">{teacher ? `${teacher.title} ${teacher.displayName}` : "המורה"}</span>
          </div>
          <div className="flex-1 rounded-2xl border-[6px] border-amber-800 bg-emerald-800 p-3 text-white shadow-inner">
            <p className="text-sm font-bold text-emerald-200">✏️ על הלוח היום</p>
            {mission ? (
              <>
                <p className="font-display text-xl font-semibold">{mission.emoji} {mission.title}</p>
                <p className="text-sm text-emerald-50/90">{mission.description}</p>
                <Link href="/world" className="mt-1 inline-block text-sm font-bold text-sun underline">{mission.done ? "✅ השלמת את המשימה!" : "למשימה ←"}</Link>
              </>
            ) : (
              <p className="font-display text-lg">{teacher?.greeting ?? "ברוכים הבאים לכיתה!"}</p>
            )}
          </div>
        </div>
      </section>

      {/* Class hero spotlight */}
      {room.heroChild && (
        <section className="bg-night flex items-center gap-3 rounded-3xl p-3.5 text-white shadow-pop">
          <div className="relative shrink-0">
            <HeroFigure hero={room.heroChild} hasImage={!!room.heroImageKey} uniform={room} size={72} />
            <span className="absolute -top-2 -right-1 text-2xl">👑</span>
          </div>
          <div>
            <p className="font-display text-xl font-semibold">{room.heroTitle}: {childName(room.heroChild)}</p>
            <p className="text-sm text-white/80">מוביל את ההרפתקה — וכולנו גיבורים יחד איתו!</p>
          </div>
        </section>
      )}

      {/* Seats */}
      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">החברים שלי לכיתה</h2>
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {kids.map((k) => {
            const mine = k.id === child.id;
            const isHero = k.id === heroId;
            const body = (
              <>
                <div className="relative">
                  <ChildAvatar config={visibleAvatar(k, mine || staff)} uniform={room} size={72} ring={mine ? "#ffc531" : isHero ? "#ff9fd0" : undefined} />
                  {isHero && <span className="absolute -top-2 -right-1 text-xl">👑</span>}
                  {mine && <span className="absolute -bottom-1 -left-1 rounded-full bg-sun px-1.5 text-xs font-bold text-ink shadow">אני!</span>}
                </div>
                <span className="mt-1 max-w-full truncate font-display font-semibold">{childName(k)}</span>
                {/* the desk */}
                <span className="mt-1 h-2.5 w-full rounded-md bg-gradient-to-b from-amber-400 to-amber-600" />
              </>
            );
            return (
              <li key={k.id}>
                {mine ? (
                  <Link href="/world/profile" className="card3d flex flex-col items-center border-sun! bg-amber-50! p-2 transition-transform active:scale-95">{body}</Link>
                ) : (
                  <div className="card3d flex flex-col items-center p-2">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-center text-sm text-ink/60">💜 בכיתה שלנו כולם חברים, וכל אחד מתקדם בקצב שלו.</p>
      </section>

      <section className="card3d p-4">
        <h2 className="mb-2 text-xl font-bold text-grape-800">מדליות שבחרנו לשתף</h2>
        {sharedBadges.length ? <ul className="flex flex-wrap gap-2">{sharedBadges.map((badge) => (
          <li key={badge.id} className="chip bg-grape-50">{badge.achievement.emoji} {badge.achievement.titleHe} · {childName(badge.child)}</li>
        ))}</ul> : <p>כאן יופיעו מדליות שחברים יבחרו לשתף עם הכיתה.</p>}
        <Link href="/world/achievements" className="mt-2 inline-block underline">לבחירת המדליות שלי</Link>
      </section>
      {room.galleryEnabled && (
        <Link href="/world/gallery" className="btn3d btn-candy self-center">🖼️ גלריית הכיתה</Link>
      )}
    </div>
  );
}

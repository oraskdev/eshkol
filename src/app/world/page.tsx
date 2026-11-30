import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { openMissions, visibleAnnouncements } from "@/lib/world-data";
import { upcomingBirthdays } from "@/lib/services/stats";
import { isBirthdayToday } from "@/lib/dates";
import { childName } from "@/lib/display";
import { HeroFigure } from "@/components/world/HeroFigure";
import { MissionCard } from "@/components/world/MissionCard";
import { TeacherAvatar } from "@/components/avatar/TeacherAvatar";
import { InstallPrompt } from "@/components/ui/pwa";
import { ConfettiOnMount } from "@/components/ui/Confetti";
import { EmptyState } from "@/components/ui/EmptyState";

const QUICK = [
  { href: "/world/games", emoji: "🎮", label: "משחקים", cls: "from-sky2 to-blue-600" },
  { href: "/world/stories", emoji: "📚", label: "סיפורים", cls: "from-candy to-fuchsia-600" },
  { href: "/world/pet", emoji: "🐣", label: "החיה שלי", cls: "from-leaf to-emerald-600" },
  { href: "/world/achievements", emoji: "🏅", label: "הישגים", cls: "from-sun to-tangerine" },
  { href: "/world/map", emoji: "🗺️", label: "מפת העולם", cls: "from-grape-400 to-grape-700" },
  { href: "/world/classroom", emoji: "🏫", label: "הכיתה", cls: "from-tangerine to-rose-500" },
  { href: "/world/print", emoji: "🖨️", label: "דפי יצירה", cls: "from-teal-400 to-cyan-600" },
  { href: "/world/vacations", emoji: "📅", label: "לוח חופשות", cls: "from-grape-500 to-indigo-700" },
  { href: "/world/birthdays", emoji: "🎂", label: "ימי הולדת", cls: "from-pink-400 to-rose-500" },
];

export default async function WorldHome({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { room, child } = await getWorldContext();
  const teacher = room.teachers[0];
  const [missions, news, birthdays, recent] = await Promise.all([
    openMissions(room.id, child.id),
    visibleAnnouncements(room.id, "CHILDREN"),
    upcomingBirthdays(room.id, 14),
    prisma.childAchievement.findMany({ where: { childId: child.id }, orderBy: { awardedAt: "desc" }, take: 4, include: { achievement: true } }),
  ]);
  const myBirthday = isBirthdayToday(child.birthday);
  const todays = missions.find((m) => !m.done) ?? missions[0];
  const hero = room.heroChild;
  const iAmHero = hero?.id === child.id;

  return (
    <div className="flex flex-col gap-4">
      {(welcome || myBirthday) && <ConfettiOnMount kind={myBirthday ? "birthday" : "burst"} />}

      {myBirthday && (
        <section className="animate-pop rounded-3xl bg-gradient-to-l from-candy via-sun to-sky2 p-5 text-center text-white shadow-pop">
          <div className="text-6xl">🎂🎈🎉</div>
          <h2 className="text-3xl font-bold drop-shadow">יום הולדת שמח, {childName(child)}!</h2>
          <p className="font-semibold drop-shadow">כל כיתה {room.className} מאחלת לך יום מלא שמחה והפתעות!</p>
        </section>
      )}

      <h1 className="text-3xl font-bold text-grape-800">
        שלום, <span className="text-gradient">{childName(child)}</span>! 👋
      </h1>

      {/* Hero banner — the class hero welcomes everyone */}
      <section className="bg-night relative overflow-hidden rounded-[2rem] p-5 text-white shadow-pop">
        <span className="animate-float absolute left-4 top-3 text-3xl">✨</span>
        <span className="animate-float absolute left-1/3 bottom-2 text-2xl" style={{ animationDelay: "1s" }}>⭐</span>
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <HeroFigure hero={hero} hasImage={!!room.heroImageKey} uniform={room} size={116} />
            <span className="absolute -top-3 -right-1 text-3xl">👑</span>
          </div>
          <div>
            <p className="chip mb-1 bg-sun text-ink">{room.heroTitle}{hero ? ` · ${childName(hero)}` : ""}</p>
            <p className="rounded-2xl rounded-tr-sm bg-white/95 px-3 py-2 font-display text-lg font-semibold text-ink">
              {iAmHero ? "זה העולם שלנו! בוא נראה לכולם איך יוצאים להרפתקה 💪" : room.heroGreeting}
            </p>
            <p className="mt-1.5 text-sm text-white/80">{room.slogan}</p>
          </div>
        </div>
      </section>

      <Link href="/world/tour" className="card3d flex items-center gap-3 p-3.5 transition-transform active:scale-[0.98]">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-candy to-grape-500 text-3xl text-white shadow-pop">{room.introVideoKey ? "🎬" : "🧭"}</span>
        <span className="flex-1">
          <b className="block font-display text-xl text-grape-800">{room.introVideoKey ? `${hero ? childName(hero) : "גיבור הכיתה"} מסביר: מה יש בעולם שלנו?` : "סיור בעולם שלנו"}</b>
          <span className="text-sm text-ink/70">{room.introVideoKey ? "סרטון קצר והסבר על כל מה שאפשר לעשות כאן" : "הסבר קצר על כל מה שאפשר לעשות כאן"}</span>
        </span>
        <span className="text-2xl text-grape-500">◀</span>
      </Link>

      {/* Today's mission */}
      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">🎯 המשימה של היום</h2>
        {todays && teacher ? (
          <MissionCard mission={todays} teacherName={teacher.displayName} teacherStyle={teacher.avatarStyle} />
        ) : (
          <EmptyState emoji="🌤️" title="אין משימה כרגע" text="המורה תפרסם משימה חדשה בקרוב. בינתיים — יוצאים לשחק!" />
        )}
      </section>

      <section className="grid grid-cols-3 gap-2.5">
        {QUICK.map((q) => (
          <Link key={q.href} href={q.href} className={`flex flex-col items-center gap-0.5 rounded-3xl bg-gradient-to-b ${q.cls} px-1 py-3 text-center text-white shadow-pop transition-transform active:translate-y-1`}>
            <span className="text-4xl drop-shadow">{q.emoji}</span>
            <span className="font-display text-sm font-semibold leading-tight drop-shadow">{q.label}</span>
          </Link>
        ))}
      </section>

      {news.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-2xl font-bold text-grape-800">📣 הודעות</h2>
          {news.map((n) => (
            <article key={n.id} className="card3d flex items-start gap-3 p-3.5">
              {teacher ? <TeacherAvatar size={44} style={teacher.avatarStyle} className="shrink-0" /> : <span className="text-3xl">{n.emoji}</span>}
              <div>
                <h3 className="text-lg font-semibold">{n.emoji} {n.title}</h3>
                <p className="whitespace-pre-line text-ink/75">{n.body}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">🏅 ההישגים האחרונים שלי</h2>
        {recent.length > 0 ? (
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {recent.map((r) => (
              <Link href="/world/achievements" key={r.id} className="card3d flex min-w-28 flex-col items-center p-3 text-center">
                <span className="text-4xl">{r.achievement.emoji}</span>
                <span className="text-sm font-bold leading-tight">{r.achievement.titleHe}</span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState emoji="🌟" title="ההישג הראשון מחכה לך" text="משחקים משחק אחד — ומקבלים מדליה!" />
        )}
      </section>

      {birthdays.length > 0 && (
        <section className="card3d p-4">
          <h2 className="mb-1 text-xl font-bold text-grape-800">🎂 ימי הולדת קרובים</h2>
          <ul className="flex flex-wrap gap-2">
            {birthdays.slice(0, 5).map((b) => (
              <li key={b.id} className="chip bg-pink-100">
                🎈 {b.firstName} · {b.inDays === 0 ? "היום!" : b.inDays === 1 ? "מחר" : `בעוד ${b.inDays} ימים`}
              </li>
            ))}
          </ul>
        </section>
      )}

      <InstallPrompt appName={room.appNameHe} />
    </div>
  );
}

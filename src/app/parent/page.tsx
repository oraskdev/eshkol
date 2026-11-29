import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireZone } from "@/lib/auth/session";
import { getClassRoom, onboardingPath, ownChildren } from "@/lib/classroom";
import { visibleAnnouncements } from "@/lib/world-data";
import { upcomingBirthdays } from "@/lib/services/stats";
import { childName } from "@/lib/display";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { formatHeDate, formatHeDateTime } from "@/lib/dates";
import { getGame } from "@/lib/games/registry";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { InstallPrompt } from "@/components/ui/pwa";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "אזור ההורים" };

export default async function ParentHome() {
  const auth = await requireZone("parent");
  const room = await getClassRoom();
  // Parent isolation: every query below is scoped to the caller's own children.
  const kids = await ownChildren(auth);
  if (kids.length === 0) {
    return (
      <EmptyState emoji="🧒" title="אין ילד/ה מקושר/ת לחשבון" text={auth.role === "ADMIN" ? "אפשר לקשר ילד/ה לחשבון שלך מתוך ניהול התלמידים." : "פנו למנהל הכיתה לקבלת קוד הזמנה."}>
        {auth.role === "ADMIN" && <Link href="/admin/students" className="btn3d">לניהול התלמידים</Link>}
      </EmptyState>
    );
  }
  const pendingKid = kids.find((k) => k.onboardingStep < 5);
  if (pendingKid) redirect(onboardingPath(pendingKid.onboardingStep));
  const child = kids[0];
  const [sessions, badges, missionsDone, storyViews, news, birthdays, recentGames] = await Promise.all([
    prisma.gameSession.count({ where: { childId: child.id } }),
    prisma.childAchievement.findMany({ where: { childId: child.id }, include: { achievement: true }, orderBy: { awardedAt: "desc" } }),
    prisma.missionCompletion.count({ where: { childId: child.id } }),
    prisma.storyView.findMany({ where: { childId: child.id }, distinct: ["storyId"], select: { storyId: true } }),
    visibleAnnouncements(room.id, "PARENTS"),
    upcomingBirthdays(room.id, 21),
    prisma.gameSession.findMany({ where: { childId: child.id }, orderBy: { createdAt: "desc" }, take: 6 }),
  ]);
  const stats = [
    ["⭐", "כוכבים", child.stars], ["🎮", "משחקים", sessions], ["✅", "משימות", missionsDone], ["📖", "סיפורים", storyViews.length], ["🏅", "הישגים", badges.length], ["🔥", "ימים ברצף", child.streakDays],
  ] as const;
  return (
    <div className="flex flex-col gap-4">
      <section className="card3d flex items-center gap-4 p-4">
        <ChildAvatar config={parseAvatarConfig(child.avatarConfig, child.id)} uniform={room} size={96} />
        <div>
          <p className="text-sm text-ink/60">שלום {auth.displayName} 👋</p>
          <h1 className="text-3xl font-bold text-grape-800">ההתקדמות של {childName(child)}</h1>
          <p className="text-ink/70">כיתה {room.className} · {room.schoolName}</p>
        </div>
      </section>
      <section className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
        {stats.map(([e, l, v]) => (
          <div key={l} className="card3d p-3 text-center">
            <div className="text-2xl">{e}</div>
            <div className="font-display text-2xl font-bold text-grape-700">{v}</div>
            <div className="text-xs font-semibold text-ink/65">{l}</div>
          </div>
        ))}
      </section>
      <section className="card3d p-4">
        <h2 className="mb-2 text-xl font-bold text-grape-800">📣 הודעות מהמורה</h2>
        {news.length ? (
          <ul className="flex flex-col gap-2">
            {news.map((n) => (
              <li key={n.id} className="rounded-2xl bg-grape-50 p-3">
                <b>{n.emoji} {n.title}</b> <span className="text-xs text-ink/50">{formatHeDate(n.publishedAt)}</span>
                <p className="whitespace-pre-line text-ink/80">{n.body}</p>
              </li>
            ))}
          </ul>
        ) : <p className="text-ink/60">אין הודעות חדשות.</p>}
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="card3d p-4">
          <h2 className="mb-2 text-xl font-bold text-grape-800">🎮 פעילות אחרונה</h2>
          {recentGames.length ? (
            <ul className="flex flex-col gap-1.5 text-sm">
              {recentGames.map((g) => (
                <li key={g.id} className="flex justify-between gap-2">
                  <span>{getGame(g.gameSlug)?.emoji} {getGame(g.gameSlug)?.titleHe} <span className="text-ink/50">({getGame(g.gameSlug)?.skillHe})</span></span>
                  <span className="whitespace-nowrap text-ink/60">{"⭐".repeat(g.starsEarned)} · {formatHeDateTime(g.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-ink/60">עוד לא שיחקו. המשחק הראשון מחכה!</p>}
        </div>
        <div className="card3d p-4">
          <h2 className="mb-2 text-xl font-bold text-grape-800">🏅 הישגים</h2>
          {badges.length ? (
            <div className="flex flex-wrap gap-1.5">{badges.map((b) => <span key={b.id} className="chip bg-grape-50">{b.achievement.emoji} {b.achievement.titleHe}</span>)}</div>
          ) : <p className="text-ink/60">ההישג הראשון בדרך.</p>}
        </div>
      </section>
      {birthdays.length > 0 && (
        <section className="card3d p-4">
          <h2 className="mb-2 text-xl font-bold text-grape-800">🎂 ימי הולדת קרובים בכיתה</h2>
          <ul className="flex flex-wrap gap-2">{birthdays.map((b) => <li key={b.id} className="chip bg-pink-100">🎈 {b.firstName} · {formatHeDate(b.birthday)}</li>)}</ul>
        </section>
      )}
      <Link href="/world/tour" className="card3d flex items-center gap-3 p-4">
        <span className="text-4xl">🎬</span>
        <span><b className="block font-display text-lg text-grape-800">סיור מודרך באפליקציה</b><span className="text-sm text-ink/70">סרטון קצר והסבר על כל אזור — כדאי לצפות יחד עם הילד/ה.</span></span>
      </Link>
      <InstallPrompt appName={room.appNameHe} />
    </div>
  );
}

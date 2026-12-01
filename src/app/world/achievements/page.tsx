import { setAchievementSharing } from "../actions";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { childName } from "@/lib/display";
import { formatHeDate } from "@/lib/dates";

export const metadata = { title: "ההישגים שלי" };

export default async function AchievementsPage() {
  const { room, child, preview } = await getWorldContext();
  const [all, mine, games, missions, stories, classStars] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.childAchievement.findMany({ where: { childId: child.id } }),
    prisma.gameSession.count({ where: { childId: child.id } }),
    prisma.missionCompletion.count({ where: { childId: child.id } }),
    prisma.storyView.findMany({ where: { childId: child.id }, distinct: ["storyId"], select: { storyId: true } }),
    prisma.childProfile.aggregate({ where: { classRoomId: room.id }, _sum: { stars: true } }),
  ]);
  const got = new Map(mine.map((m) => [m.achievementId, m]));
  const badges = all.filter((a) => !a.isCertificate);
  const certs = all.filter((a) => a.isCertificate);
  const stats = [
    { emoji: "⭐", label: "כוכבים", value: child.stars },
    { emoji: "🪙", label: "מטבעות", value: child.coins },
    { emoji: "🎮", label: "משחקים", value: games },
    { emoji: "✅", label: "משימות", value: missions },
    { emoji: "📖", label: "סיפורים", value: stories.length },
    { emoji: "🔥", label: "ימים ברצף", value: child.streakDays },
  ];
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold text-grape-800">🏅 ההישגים של {childName(child)}</h1>
      <section className="grid grid-cols-3 gap-2.5">
        {stats.map((s) => (
          <div key={s.label} className="card3d p-3 text-center">
            <div className="text-3xl">{s.emoji}</div>
            <div className="font-display text-2xl font-bold text-grape-700">{s.value}</div>
            <div className="text-sm font-semibold text-ink/65">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Class board: collective, never comparative */}
      <section className="bg-night rounded-3xl p-4 text-center text-white shadow-pop">
        <p className="font-display text-xl font-semibold">🌈 כולנו מתקדמים יחד!</p>
        <p className="text-white/85">כל ילדי כיתה {room.className} אספו ביחד</p>
        <p className="font-display text-5xl font-bold text-sun">{classStars._sum.stars ?? 0} ⭐</p>
        <p className="text-sm text-white/70">כל כוכב של כל אחד מוסיף לכולנו.</p>
      </section>

      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">המדליות שלי ({badges.filter((b) => got.has(b.id)).length}/{badges.length})</h2>
        <p className="mb-3">כל מדליה חדשה נשארת בפרופיל שלך. אפשר לבחור איזו מדליה להראות לחברים בלוח הכיתה ולהסיר אותה בכל רגע.</p>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {badges.map((b) => {
            const award = got.get(b.id);
            const at = award?.awardedAt;
            return (
              <li key={b.id} className={`card3d flex flex-col items-center p-3 text-center ${at ? "" : "opacity-55 grayscale"}`}>
                <span className={`text-5xl ${at ? "animate-float" : ""}`}>{at ? b.emoji : "🔒"}</span>
                <span className="font-display font-semibold leading-tight">{b.titleHe}</span>
                <span className="text-xs text-ink/65">{at ? formatHeDate(at) : b.descriptionHe}</span>
                {award && !preview && <form action={setAchievementSharing} className="mt-2 text-center">
                  <input type="hidden" name="awardId" value={award.id} />
                  <input type="hidden" name="visibility" value={award.sharedWithClass ? "private" : "class"} />
                  <p className="text-xs">{award.sharedWithClass ? "מופיעה בכיתה" : "אישית"}</p>
                  <button className="btn3d btn-sm btn-ghost mt-1" aria-label={`${award.sharedWithClass ? "הסרת" : "שיתוף"} המדליה ${b.titleHe} ${award.sharedWithClass ? "מלוח הכיתה" : "בלוח הכיתה"}`}>
                    {award.sharedWithClass ? "הסרה מהלוח" : "שיתוף עם הכיתה"}
                  </button>
                </form>}
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-2xl font-bold text-grape-800">📜 התעודות שלי</h2>
        <div className="flex flex-col gap-3">
          {certs.map((c) => {
            const at = got.get(c.id)?.awardedAt;
            return at ? (
              <Link key={c.id} href={`/world/print/certificate-${c.key}`} className="relative overflow-hidden rounded-3xl border-4 border-double border-amber-500 bg-gradient-to-b from-amber-50 to-amber-100 p-4 text-center shadow-pop">
                <span className="text-5xl">{c.emoji}</span>
                <p className="font-display text-2xl font-bold text-amber-900">{c.titleHe}</p>
                <p className="text-amber-800">מוענקת ל{childName(child)} · {formatHeDate(at, true)}</p>
                <span className="chip mt-2">🖨️ להדפסה</span>
              </Link>
            ) : (
              <div key={c.id} className="rounded-3xl border-2 border-dashed border-grape-200 bg-white/60 p-4 text-center text-ink/60">
                🔒 {c.titleHe} — {c.descriptionHe}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

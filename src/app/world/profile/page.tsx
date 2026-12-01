import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { getPetView } from "@/lib/services/pets";
import { childName } from "@/lib/display";
import { parseAvatarConfig } from "@/lib/avatar/config";
import { formatHeDate } from "@/lib/dates";
import { stageFor } from "@/lib/pet";
import { ChildAvatar } from "@/components/avatar/ChildAvatar";
import { EggArt, PetArt } from "@/components/pet/PetArt";

export const metadata = { title: "הפרופיל שלי" };

export default async function ProfilePage() {
  const { auth, room, child } = await getWorldContext();
  const [pet, badges, ai] = await Promise.all([
    getPetView(child.id),
    prisma.childAchievement.findMany({ where: { childId: child.id }, include: { achievement: true }, orderBy: { awardedAt: "desc" }, take: 8 }),
    prisma.avatarAsset.findFirst({ where: { childId: child.id, kind: "AI_IMAGE", isActive: true } }),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <section className="bg-night relative overflow-hidden rounded-[2rem] p-6 text-center text-white shadow-pop">
        <div className="flex items-end justify-center gap-2">
          {ai ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/files/avatar/${child.id}?v=${ai.id}`} alt="הדמות שלי" className="size-40 rounded-full border-4 border-white object-cover shadow-pop" />
          ) : (
            <ChildAvatar config={parseAvatarConfig(child.avatarConfig, child.id)} uniform={room} size={160} ring="#ffc531" className="animate-float drop-shadow-2xl" />
          )}
          <Link href="/world/pet" className="-mr-4">{pet.hatched ? <PetArt type={pet.type} stage={stageFor(pet.level)} equipped={pet.equipped} size={90} /> : <EggArt size={80} />}</Link>
        </div>
        <h1 className="mt-2 text-4xl font-bold">{childName(child)}</h1>
        <p className="text-white/85">כיתה {room.className}{child.birthday ? ` · יום הולדת: ${formatHeDate(child.birthday)}` : ""}</p>
        <div className="mt-3 flex justify-center gap-2">
          <span className="chip text-ink">⭐ {child.stars}</span>
          <span className="chip text-ink">🪙 {child.coins}</span>
          <span className="chip text-ink">🔥 {child.streakDays}</span>
        </div>
      </section>
      <section className="card3d p-4">
        <h2 className="mb-2 text-xl font-bold text-grape-800">המדליות האחרונות</h2>
        {badges.length ? (
          <div className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b.id} className="chip bg-grape-50 text-base">{b.achievement.emoji} {b.achievement.titleHe}</span>
            ))}
          </div>
        ) : (
          <p className="text-ink/65">עוד רגע תהיה כאן המדליה הראשונה שלך! 🌟</p>
        )}
        <Link href="/world/achievements" className="btn3d btn-sun btn-sm mt-3">לבחירת מדליות לשיתוף ולכל ההישגים</Link>
      </section>
      <p className="text-center text-sm text-ink/60">
        {auth.childView ? <Link href="/world/gate" className="underline">🔒 אזור ההורים</Link> : auth.role === "PARENT" ? <Link href="/parent/settings" className="underline">👤 הורים: עריכת הדמות, התמונה וההגדרות</Link> : null}
      </p>
    </div>
  );
}

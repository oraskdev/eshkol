import Link from "next/link";
import { TeacherAvatar } from "@/components/avatar/TeacherAvatar";
import { SubmitButton } from "@/components/ui/forms";
import { completeMissionAction } from "@/app/world/actions";

type M = { id: string; title: string; description: string; emoji: string; type: string; gameSlug: string | null; rewardStars: number; rewardCoins: number; done: boolean };

/** "Today's mission" from the teacher. */
export function MissionCard({ mission, teacherName, teacherStyle, compact = false }: { mission: M; teacherName: string; teacherStyle: number; compact?: boolean }) {
  return (
    <article className={`card3d relative overflow-hidden p-4 ${mission.done ? "bg-emerald-50/90" : ""}`}>
      <div className="flex items-start gap-3">
        {!compact && <TeacherAvatar size={64} style={teacherStyle} className="shrink-0" />}
        <div className="flex-1">
          <p className="text-sm font-bold text-grape-500">משימה מ{teacherName}</p>
          <h3 className="text-xl font-semibold text-ink">
            {mission.emoji} {mission.title}
          </h3>
          <p className="text-ink/75">{mission.description}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="chip bg-sun/30">⭐ {mission.rewardStars}</span>
            <span className="chip bg-sun/30">🪙 {mission.rewardCoins}</span>
            {mission.done ? (
              <span className="chip bg-leaf text-white">✅ הושלמה! כל הכבוד</span>
            ) : mission.type === "GAME" && mission.gameSlug ? (
              <Link href={`/world/games/${mission.gameSlug}`} className="btn3d btn-sky btn-sm">למשחק 🎮</Link>
            ) : mission.type === "STORY" ? (
              <Link href="/world/stories" className="btn3d btn-sky btn-sm">לסיפורים 📚</Link>
            ) : (
              <form action={completeMissionAction}>
                <input type="hidden" name="missionId" value={mission.id} />
                <SubmitButton className="btn3d btn-leaf btn-sm">עשיתי! ✅</SubmitButton>
              </form>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

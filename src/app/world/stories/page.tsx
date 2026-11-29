import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { storyFilter } from "@/lib/world-data";
import { STORY_TYPE_HE, themeOf } from "@/lib/story-themes";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "סיפורים" };

export default async function StoriesPage() {
  const { room, child } = await getWorldContext();
  const [stories, views] = await Promise.all([
    prisma.story.findMany({ where: storyFilter(room.id, child.id), orderBy: { publishedAt: "desc" } }),
    prisma.storyView.findMany({ where: { childId: child.id }, distinct: ["storyId"], select: { storyId: true } }),
  ]);
  const seen = new Set(views.map((v) => v.storyId));
  if (stories.length === 0) return <EmptyState emoji="📚" title="הספרייה עוד ריקה" text="בקרוב יופיעו כאן סיפורים והרפתקאות של הכיתה." />;
  const featured = stories[0];
  const ft = themeOf(featured.coverTheme);
  const rows = Object.keys(STORY_TYPE_HE)
    .map((type) => ({ type, items: stories.filter((s) => s.type === type) }))
    .filter((r) => r.items.length > 0);
  const mine = stories.filter((s) => s.forChildId === child.id);

  const Card = ({ s }: { s: (typeof stories)[number] }) => {
    const t = themeOf(s.coverTheme);
    return (
      <Link href={`/world/stories/${s.id}`} className="relative flex aspect-[3/4] w-36 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl p-3 text-white shadow-pop transition-transform active:scale-95 sm:w-44" style={{ background: `linear-gradient(165deg, ${t.from}, ${t.to})` }}>
        <span className="absolute inset-x-0 top-5 text-center text-7xl drop-shadow-lg">{s.coverEmoji}</span>
        {seen.has(s.id) && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-1.5 text-xs font-bold text-leaf">✓ קראתי</span>}
        {s.videoUrl && <span className="absolute right-2 top-2 rounded-full bg-black/40 px-1.5 text-xs">🎬</span>}
        <span className="font-display text-lg font-semibold leading-tight drop-shadow">{s.title}</span>
      </Link>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-3xl font-bold text-grape-800">📚 ספריית הסיפורים</h1>
      <Link href={`/world/stories/${featured.id}`} className="relative overflow-hidden rounded-[2rem] p-5 text-white shadow-pop" style={{ background: `linear-gradient(135deg, ${ft.from}, ${ft.to})` }}>
        <span className="animate-float absolute left-4 top-3 text-8xl drop-shadow-lg">{featured.coverEmoji}</span>
        <p className="chip mb-2 bg-white/25 text-white">✨ חדש בספרייה</p>
        <h2 className="max-w-[65%] text-3xl font-bold drop-shadow">{featured.title}</h2>
        <p className="mt-1 max-w-[70%] text-white/90">{featured.summary}</p>
        <span className="btn3d btn-sun btn-sm mt-3">קוראים עכשיו ▶</span>
      </Link>
      {mine.length > 0 && (
        <section>
          <h2 className="mb-2 text-xl font-bold text-grape-800">💌 נכתב במיוחד בשבילי</h2>
          <div className="flex snap-x gap-3 overflow-x-auto pb-3">{mine.map((s) => <Card key={s.id} s={s} />)}</div>
        </section>
      )}
      {rows.map((r) => (
        <section key={r.type}>
          <h2 className="mb-2 text-xl font-bold text-grape-800">{STORY_TYPE_HE[r.type]}</h2>
          <div className="flex snap-x gap-3 overflow-x-auto pb-3">{r.items.map((s) => <Card key={s.id} s={s} />)}</div>
        </section>
      ))}
    </div>
  );
}

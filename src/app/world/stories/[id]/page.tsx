import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { storyFilter } from "@/lib/world-data";
import { recordStoryView, grantAchievements } from "@/lib/services/progress";
import { themeOf } from "@/lib/story-themes";
import { ReadAloud } from "./ReadAloud";

export default async function StoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { auth, room, child, preview } = await getWorldContext();
  // The filter enforces privacy: personalised stories are only readable by their child.
  const story = await prisma.story.findFirst({ where: { id, ...storyFilter(room.id, child.id) } });
  if (!story) notFound();
  if (!preview) {
    await recordStoryView(child.id, story.id, room.id, auth.userId);
    await grantAchievements(child.id);
  }
  const t = themeOf(story.coverTheme);
  const safeVideo = story.videoUrl && /^https:\/\/[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?$/i.test(story.videoUrl) ? story.videoUrl : null;
  return (
    <article className="flex flex-col gap-4">
      <Link href="/world/stories" className="chip self-start">→ חזרה לספרייה</Link>
      <header className="relative overflow-hidden rounded-[2rem] p-6 text-center text-white shadow-pop" style={{ background: `linear-gradient(135deg, ${t.from}, ${t.to})` }}>
        <div className="animate-float text-8xl drop-shadow-lg">{story.coverEmoji}</div>
        <h1 className="text-4xl font-bold drop-shadow">{story.title}</h1>
        <p className="mt-1 text-white/90">{story.summary}</p>
      </header>
      <div className="flex justify-center"><ReadAloud text={`${story.title}. ${story.content}`} /></div>
      {safeVideo && <video src={safeVideo} controls playsInline preload="metadata" className="w-full rounded-3xl shadow-pop" />}
      <div className="card3d p-5 sm:p-7">
        {story.content.split(/\n{2,}/).map((p, i) => (
          <p key={i} className="mb-4 whitespace-pre-line text-xl leading-loose last:mb-0">{p}</p>
        ))}
        <p className="mt-6 text-center font-display text-2xl font-semibold text-grape-600">— סוף —</p>
      </div>
      <Link href="/world/stories" className="btn3d self-center">עוד סיפורים 📚</Link>
    </article>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { getGame } from "@/lib/games/registry";
import { GameShell } from "@/games/GameShell";
import { EmptyState } from "@/components/ui/EmptyState";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGame((await params).slug);
  return { title: g?.titleHe ?? "משחק" };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await getWorldContext();
  const def = getGame(slug);
  if (!def) notFound();
  const row = await prisma.game.findUnique({ where: { slug } });
  if (!def.playable || !row?.isEnabled) {
    return (
      <EmptyState emoji={def.emoji} title={`${def.titleHe} — בקרוב!`} text="המשחק הזה עוד בהכנה. בינתיים יש עוד המון משחקים שמחכים לך.">
        <Link href="/world/games" className="btn3d">לכל המשחקים</Link>
      </EmptyState>
    );
  }
  return <GameShell slug={def.slug} title={def.titleHe} emoji={def.emoji} description={def.descriptionHe} />;
}

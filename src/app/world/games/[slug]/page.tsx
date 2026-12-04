import { classroomGame } from "@/lib/games/catalog-row";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { getGame } from "@/lib/games/registry";
import { GameShell } from "@/games/GameShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { childName, visibleAvatar } from "@/lib/display";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGame((await params).slug);
  return { title: g?.titleHe ?? "משחק" };
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { auth, room, child } = await getWorldContext();
  const def = getGame(slug);
  if (!def) notFound();
  const row = await classroomGame(def);
  if (!def.playable || !row?.isEnabled) {
    return (
      <EmptyState emoji={def.emoji} title={`${def.titleHe} — בקרוב!`} text="המשחק הזה עוד בהכנה. בינתיים יש עוד המון משחקים שמחכים לך.">
        <Link href="/world/games" className="btn3d">לכל המשחקים</Link>
      </EmptyState>
    );
  }
  // The class takes part in the games: first names + cartoon avatars, under the
  // same privacy rule as the classroom screen (custom avatar only with consent).
  const staff = auth.role !== "PARENT";
  const kids = await prisma.childProfile.findMany({ where: { classRoomId: room.id }, orderBy: { seatIndex: "asc" }, select: { id: true, firstName: true, nickname: true, avatarConfig: true, sharedDisplay: true } });
  const classmates = kids.map((k) => ({ id: k.id, name: childName(k).slice(0, 14), avatar: visibleAvatar(k, k.id === child.id || staff), isMe: k.id === child.id, isHero: k.id === room.heroChildId }));
  const classInfo = { classmates, me: classmates.find((k) => k.isMe) ?? null, className: room.className, uniform: { shirtColor: room.shirtColor, shirtLine1: room.shirtLine1, shirtLine2: room.shirtLine2 } };
  return <GameShell slug={def.slug} title={def.titleHe} emoji={def.emoji} description={def.descriptionHe} classInfo={classInfo} />;
}

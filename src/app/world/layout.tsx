export const metadata={manifest:"/class-manifest.webmanifest"};
import { Splash } from "@/components/ui/Splash";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { WorldNav } from "@/components/world/WorldNav";
import { SoundToggle } from "@/components/ui/sound";
import { NikudToggle } from "@/components/ui/nikud";
import { Heartbeat } from "@/components/ui/pwa";
import { getWorldContext } from "@/lib/classroom";

export default async function WorldLayout({ children }: { children: React.ReactNode }) {
  const { auth, room, child, preview } = await getWorldContext();
  const theme = room.themes[0];
  return (
    <div className="bg-world min-h-dvh overflow-x-clip pb-28">
      <Splash nameHe={room.appNameHe} slogan={room.slogan} />
      <header className="no-print sticky top-0 z-30 border-b-2 border-white/70 bg-white/75 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-2">
          <Link href="/world" aria-label="דף הבית">
            <Logo nameHe={room.appNameHe} size="sm" />
          </Link>
          <div className="flex shrink-0 items-center gap-1 [&_.chip]:px-2.5">
            {theme && <span className="chip" title={theme.nameHe}>{theme.emoji}</span>}
            <Link href="/world/achievements" className="chip" aria-label={`${child.stars} כוכבים`}>⭐ {child.stars}</Link>
            <Link href="/world/pet" className="chip" aria-label={`${child.coins} מטבעות`}>🪙 {child.coins}</Link>
            <NikudToggle compact />
            <SoundToggle />
            <Link href={auth.childView ? "/world/gate" : auth.role === "PARENT" ? "/parent" : auth.role === "TEACHER" ? "/teacher" : "/admin"} className="chip" aria-label="אזור המבוגרים">
              {auth.childView ? "🔒" : "👤"}
            </Link>
          </div>
        </div>
        {preview && (
          <p className="bg-amber-100 px-3 py-1 text-center text-sm font-semibold text-amber-900">
            👀 מצב תצוגה מקדימה (צוות) — רואים את העולם כמו הילדים, בלי לשמור התקדמות.
          </p>
        )}
      </header>
      <div className="mx-auto max-w-3xl px-3 pt-4">{children}</div>
      <WorldNav />
      <Heartbeat />
    </div>
  );
}

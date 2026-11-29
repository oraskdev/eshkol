import Link from "next/link";
import { prisma } from "@/lib/db";
import { getWorldContext } from "@/lib/classroom";
import { GAMES, ZONES, getZone } from "@/lib/games/registry";

export const metadata = { title: "משחקים" };

export default async function GamesHub({ searchParams }: { searchParams: Promise<{ zone?: string }> }) {
  const { zone } = await searchParams;
  const { child } = await getWorldContext();
  const [rows, best] = await Promise.all([
    prisma.game.findMany(),
    prisma.gameSession.groupBy({ by: ["gameSlug"], where: { childId: child.id }, _max: { starsEarned: true } }),
  ]);
  const enabled = new Map(rows.map((r) => [r.slug, r.isEnabled]));
  const bestStars = new Map(best.map((b) => [b.gameSlug, b._max.starsEarned ?? 0]));
  const active = zone ? getZone(zone) : undefined;
  const zones = active ? [active] : ZONES;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-grape-800">{active ? `${active.emoji} ${active.nameHe}` : "🎮 כל המשחקים"}</h1>
        {active ? <Link href="/world/games" className="chip">כל העולמות</Link> : <Link href="/world/map" className="chip">🗺️ למפה</Link>}
      </div>
      {zones.map((z) => {
        const games = GAMES.filter((g) => g.zone === z.key && enabled.get(g.slug) !== false);
        if (games.length === 0) return null;
        return (
          <section key={z.key}>
            {!active && (
              <h2 className="mb-2 flex items-center gap-2 text-xl font-bold text-grape-800">
                <span className="flex size-9 items-center justify-center rounded-xl text-xl shadow" style={{ background: `linear-gradient(160deg, ${z.from}, ${z.to})` }}>{z.emoji}</span>
                {z.nameHe}
              </h2>
            )}
            {active && <p className="mb-3 text-ink/70">{z.taglineHe}</p>}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {games.map((g) => {
                const s = bestStars.get(g.slug) ?? 0;
                const card = (
                  <>
                    <span className={`text-5xl drop-shadow ${g.playable ? "animate-float" : ""}`}>{g.emoji}</span>
                    <span className="font-display text-lg font-semibold leading-tight drop-shadow">{g.titleHe}</span>
                    <span className="text-xs font-semibold text-white/90">{g.skillHe}</span>
                    {g.playable ? (
                      <span className="mt-1 rounded-full bg-white/25 px-2 text-sm" aria-label={`${s} כוכבים`}>
                        {[1, 2, 3].map((i) => (
                          <span key={i} style={{ opacity: i <= s ? 1 : 0.35 }}>⭐</span>
                        ))}
                      </span>
                    ) : (
                      <span className="mt-1 rounded-full bg-black/25 px-2 py-0.5 text-xs font-bold">🔜 בקרוב</span>
                    )}
                  </>
                );
                const cls = "flex h-full flex-col items-center gap-0.5 rounded-3xl p-3 text-center text-white shadow-pop";
                const style = { background: `linear-gradient(160deg, ${z.from}, ${z.to})` };
                return (
                  <li key={g.slug}>
                    {g.playable ? (
                      <Link href={`/world/games/${g.slug}`} className={`${cls} transition-transform active:translate-y-1`} style={style}>{card}</Link>
                    ) : (
                      <div className={`${cls} opacity-60 saturate-50`} style={style} aria-disabled>{card}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

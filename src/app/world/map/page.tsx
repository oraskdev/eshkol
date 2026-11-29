import Link from "next/link";
import { getWorldContext } from "@/lib/classroom";
import { ZONES, gamesInZone } from "@/lib/games/registry";

export const metadata = { title: "מפת העולם" };

export default async function MapPage() {
  const { room } = await getWorldContext();
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-3xl font-bold text-grape-800">🗺️ העולם של {room.className}</h1>
      <p className="text-ink/70">לוחצים על עולם — ויוצאים להרפתקה!</p>
      <div className="relative mx-auto aspect-[3/4.4] w-full max-w-xl overflow-hidden rounded-[2rem] shadow-pop" style={{ background: "radial-gradient(circle at 30% 20%, #a5ecff, #4cc3f5 45%, #1f8fe0 100%)" }}>
        {/* waves + winding path between the islands */}
        <svg viewBox="0 0 100 147" className="absolute inset-0 size-full" aria-hidden preserveAspectRatio="none">
          {[20, 55, 90, 125].map((y) => (
            <path key={y} d={`M0 ${y} q 12 -5 25 0 t 25 0 t 25 0 t 25 0`} stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" fill="none" />
          ))}
          <path d={ZONES.map((z, i) => `${i === 0 ? "M" : "L"}${z.x} ${z.y * 1.47}`).join(" ")} stroke="#fff8ee" strokeWidth="2.2" strokeDasharray="1 4" strokeLinecap="round" fill="none" />
        </svg>
        <span className="animate-float absolute left-[45%] top-[4%] text-3xl">☁️</span>
        <span className="animate-float absolute left-[8%] top-[66%] text-2xl" style={{ animationDelay: "1.2s" }}>⛵</span>
        <span className="animate-float absolute left-[88%] top-[64%] text-2xl" style={{ animationDelay: "0.6s" }}>🐬</span>
        {ZONES.map((z, i) => {
          const playable = gamesInZone(z.key).filter((g) => g.playable).length;
          return (
            <Link key={z.key} href={`/world/games?zone=${z.key}`} className="group absolute flex w-[27%] -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${z.x}%`, top: `${z.y}%` }}>
              <span className="animate-float flex aspect-square w-full items-center justify-center rounded-[45%] border-4 border-white/90 text-[2.6rem] shadow-pop transition-transform group-active:scale-90 sm:text-6xl"
                style={{ background: `radial-gradient(circle at 35% 28%, #fff8, transparent 40%), linear-gradient(160deg, ${z.from}, ${z.to})`, animationDelay: `${i * 0.35}s` }}>
                {z.emoji}
              </span>
              <span className="-mt-2 rounded-full bg-white px-2.5 py-0.5 text-center font-display text-[0.8rem] font-semibold leading-tight text-ink shadow-[0_3px_0_rgb(35_25_66/0.2)] sm:text-base">
                {z.nameHe}
              </span>
              <span className="mt-0.5 text-[0.65rem] font-bold text-white drop-shadow">{playable} משחקים</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

import Link from "next/link";
import { getWorldContext } from "@/lib/classroom";
import { childName } from "@/lib/display";
import { PARENT_POINTS, TOUR } from "@/lib/tour";
import { HeroFigure } from "@/components/world/HeroFigure";
import { IntroVideo, introVersion } from "@/components/world/IntroVideo";
import { ConfettiOnMount } from "@/components/ui/Confetti";

export const metadata = { title: "סיור בעולם שלנו" };

/** The informative home screen: the class hero explains what everything is. */
export default async function TourPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const { room } = await getWorldContext();
  const hero = room.heroChild;
  const heroName = hero ? childName(hero) : "גיבור הכיתה";
  return (
    <div className="flex flex-col gap-5">
      {welcome && <ConfettiOnMount />}
      <header className="bg-night relative overflow-hidden rounded-[2rem] p-5 text-white shadow-pop">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <HeroFigure hero={hero} hasImage={!!room.heroImageKey} uniform={room} size={84} />
            <span className="absolute -top-2 -right-1 text-2xl">👑</span>
          </div>
          <div>
            <h1 className="text-3xl font-bold">{welcome ? "ברוכים הבאים!" : "סיור בעולם שלנו"}</h1>
            <p className="rounded-2xl rounded-tr-sm bg-white/95 px-3 py-1.5 font-display text-lg font-semibold text-ink">היי, אני {heroName}! בואו אראה לכם מה יש כאן 👇</p>
          </div>
        </div>
      </header>

      {room.introVideoKey && (
        <section className="flex flex-col items-center gap-2">
          <IntroVideo version={introVersion(room.introVideoKey)} hasPoster={!!room.introPosterKey} />
          <p className="text-center text-sm text-ink/60">▶ לוחצים על הסרטון — {heroName} מסביר הכול בדקה אחת</p>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-2xl font-bold text-grape-800">מה יש בעולם של {room.className}?</h2>
        <ol className="flex flex-col gap-3">
          {TOUR.map((t, i) => (
            <li key={t.href}>
              <Link href={t.href} className="card3d flex items-stretch gap-3 overflow-hidden p-3 transition-transform active:scale-[0.98]">
                <span className="flex w-20 shrink-0 flex-col items-center justify-center rounded-2xl text-5xl text-white shadow-pop" style={{ background: `linear-gradient(160deg, ${t.from}, ${t.to})` }}>
                  {t.emoji}
                  <span className="mt-1 rounded-full bg-white/30 px-2 font-display text-sm font-bold">{i + 1}</span>
                </span>
                <span className="flex-1 py-1">
                  <b className="block font-display text-xl text-grape-800">{t.title}</b>
                  <span className="text-ink/75">{t.text}</span>
                  <span className="mt-1 block text-sm font-bold text-grape-500">בואו נראה ←</span>
                </span>
                {t.shot && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.shot} alt="" loading="lazy" className="hidden w-20 shrink-0 self-center rounded-xl border-2 border-grape-900 object-cover object-top shadow sm:block" style={{ aspectRatio: "9/16" }} />
                )}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="card3d p-4">
        <h2 className="mb-2 text-xl font-bold text-grape-800">👨‍👩‍👧 להורים: מה חשוב לדעת</h2>
        <ul className="flex flex-col gap-2">
          {PARENT_POINTS.map(([emoji, title, text]) => (
            <li key={title} className="flex gap-2.5">
              <span className="text-2xl">{emoji}</span>
              <span><b className="text-grape-800">{title}.</b> <span className="text-ink/75">{text}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <Link href="/world" className="btn3d btn-sun self-center text-2xl">יאללה, מתחילים! 🚀</Link>
    </div>
  );
}

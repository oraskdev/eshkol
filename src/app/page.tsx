import Link from "next/link";
import { GrapeMark, Logo } from "@/components/brand/Logo";
import { InstallPrompt } from "@/components/ui/pwa";
import { NikudToggle } from "@/components/ui/nikud";
import { getBrand } from "@/lib/classroom";
import { getAuth } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { ZONES } from "@/lib/games/registry";
import { prisma } from "@/lib/db";
import { PARENT_POINTS, TOUR } from "@/lib/tour";
import { IntroVideo, introVersion } from "@/components/world/IntroVideo";


/** Public landing page. Shows branding only — never children, names or avatars. */
export default async function Landing() {
  const [brand, auth] = await Promise.all([getBrand(), getAuth()]);
  // The hero's video appears here ONLY if the admin switched it to public.
  const intro = await prisma.classRoom.findFirst({ orderBy: { createdAt: "asc" }, select: { introVideoKey: true, introPosterKey: true, introPublic: true } }).catch(() => null);
  const showVideo = !!intro?.introVideoKey && intro.introPublic;
  return (
    <main className="bg-world min-h-dvh overflow-hidden">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Logo nameHe={brand.appNameHe} />
        <div className="flex items-center gap-2">
          <NikudToggle />
          <Link href={auth ? homeFor(auth.activeRole) : "/login"} className="btn3d btn-ghost btn-sm">
            {auth ? "לעולם שלי" : "כניסה"}
          </Link>
        </div>
      </header>

      <section className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pt-6 pb-10 text-center">
        <div className="relative">
          <span className="animate-float absolute -right-16 top-2 text-5xl" style={{ animationDelay: "0.3s" }}>🚀</span>
          <span className="animate-float absolute -left-16 top-10 text-5xl" style={{ animationDelay: "0.9s" }}>🦖</span>
          <span className="animate-float absolute -right-20 bottom-4 text-4xl" style={{ animationDelay: "1.4s" }}>⭐</span>
          <span className="animate-float absolute -left-20 bottom-0 text-4xl" style={{ animationDelay: "0.6s" }}>🏝️</span>
          <GrapeMark size={190} animated className="drop-shadow-2xl" />
        </div>
        <h1 className="mt-4 text-5xl font-bold sm:text-7xl">
          <span className="text-gradient">{brand.appNameHe}</span>
        </h1>
        <p className="mt-1 font-display text-sm font-semibold tracking-[0.35em] text-grape-400">{brand.appNameEn}</p>
        <p className="mt-4 max-w-xl font-display text-2xl font-semibold text-grape-800 sm:text-3xl">{brand.slogan}</p>
        <p className="mt-2 max-w-md text-ink/70">לומדים, משחקים, מגלים – ביחד. עולם קסום, פרטי ובטוח לילדי הכיתה.</p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className="btn3d text-xl">כניסה להורים 🔑</Link>
          <Link href="/invite" className="btn3d btn-sun text-xl">יש לי קוד הזמנה 🎟️</Link>
        </div>
        <p className="mt-4 text-sm text-ink/55">🔒 הכניסה בהזמנה אישית בלבד. אין הרשמה חופשית.</p>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-8">
        <h2 className="mb-4 text-center text-3xl font-bold text-grape-800">שמונה עולמות מחכים בפנים</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ZONES.map((z, i) => (
            <div key={z.key} className="rounded-3xl p-4 text-center text-white shadow-pop" style={{ background: `linear-gradient(160deg, ${z.from}, ${z.to})` }}>
              <div className="animate-float text-5xl drop-shadow" style={{ animationDelay: `${i * 0.25}s` }}>{z.emoji}</div>
              <p className="mt-1 font-display text-lg font-semibold drop-shadow">{z.nameHe}</p>
            </div>
          ))}
        </div>
      </section>

      {showVideo && (
        <section className="mx-auto max-w-5xl px-4 pb-10 text-center">
          <h2 className="mb-1 text-3xl font-bold text-grape-800">🎬 דקה אחת — ומבינים הכול</h2>
          <p className="mb-4 text-ink/70">סיור קצר בכל מה שמחכה בפנים.</p>
          <IntroVideo version={introVersion(intro!.introVideoKey)} hasPoster={!!intro!.introPosterKey} />
        </section>
      )}

      <section className="mx-auto max-w-5xl px-4 pb-10">
        <h2 className="mb-1 text-center text-3xl font-bold text-grape-800">מה עושים בפנים?</h2>
        <p className="mb-5 text-center text-ink/70">הנה כל מה שמחכה לילדים — צעד אחר צעד.</p>
        <div className="mb-6 flex snap-x gap-3 overflow-x-auto pb-3 sm:justify-center">
          {[["/tour/map.webp", "מפת העולמות"], ["/tour/games.webp", "כל המשחקים"], ["/tour/memory.webp", "משחק הזיכרון"], ["/tour/racing.webp", "מרוץ מכוניות"], ["/tour/pet.webp", "חיית המחמד"]].map(([src, label]) => (
            <figure key={src} className="w-40 shrink-0 snap-center text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`צילום מסך: ${label}`} loading="lazy" width={520} height={1125} className="rounded-[1.6rem] border-[6px] border-grape-900 shadow-pop" />
              <figcaption className="mt-2 font-display font-semibold text-grape-800">{label}</figcaption>
            </figure>
          ))}
        </div>
        <ol className="grid gap-3 sm:grid-cols-2">
          {TOUR.map((t, i) => (
            <li key={t.title} className="card3d flex items-start gap-3 p-3.5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl text-white shadow-pop" style={{ background: `linear-gradient(160deg, ${t.from}, ${t.to})` }}>{t.emoji}</span>
              <span>
                <b className="block font-display text-lg text-grape-800">{i + 1}. {t.title}</b>
                <span className="text-ink/75">{t.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-10">
        <div className="card3d p-5">
          <h2 className="mb-3 text-center text-2xl font-bold text-grape-800">👨‍👩‍👧 להורים: מה חשוב לדעת</h2>
          <ul className="flex flex-col gap-2.5">
            {PARENT_POINTS.map(([emoji, title, text]) => (
              <li key={title} className="flex gap-2.5">
                <span className="text-2xl">{emoji}</span>
                <span><b className="text-grape-800">{title}.</b> <span className="text-ink/75">{text}</span></span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/invite" className="btn3d btn-sun btn-sm">יש לי קוד הזמנה 🎟️</Link>
            <Link href="/login" className="btn3d btn-sm">כניסה להורים 🔑</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 pb-8">
        <InstallPrompt appName={brand.appNameHe} />
      </section>

      <footer className="pb-8 text-center text-sm text-ink/55">
        <Link href="/about" className="underline">על המיזם</Link> · <Link href="/privacy" className="underline">פרטיות</Link> · <Link href="/terms" className="underline">תנאי שימוש</Link> · בלי פרסומות · בלי רכישות · בלי צ׳אט
      </footer>
    </main>
  );
}

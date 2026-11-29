import Link from "next/link";
import { GrapeMark, Logo } from "@/components/brand/Logo";
import { InstallPrompt } from "@/components/ui/pwa";
import { NikudToggle } from "@/components/ui/nikud";
import { getBrand } from "@/lib/classroom";
import { getAuth } from "@/lib/auth/session";
import { homeFor } from "@/lib/auth/permissions";
import { ZONES } from "@/lib/games/registry";

const FEATURES = [
  { emoji: "🎮", title: "משחקים", text: "מרוצים, חידות, אותיות וחשבון — הכול בכיף." },
  { emoji: "🐣", title: "חיית מחמד", text: "ביצת מסתורין שבוקעת, גדלה ומתפנקת." },
  { emoji: "📚", title: "סיפורים", text: "ספריית הרפתקאות של הכיתה." },
  { emoji: "🏅", title: "הישגים", text: "כוכבים, מדליות ותעודות — כל אחד בקצב שלו." },
];

/** Public landing page. Shows branding only — never children, names or avatars. */
export default async function Landing() {
  const [brand, auth] = await Promise.all([getBrand(), getAuth()]);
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

      <section className="mx-auto grid max-w-5xl gap-3 px-4 pb-8 sm:grid-cols-4">
        {FEATURES.map((f) => (
          <div key={f.title} className="card3d p-4 text-center">
            <div className="text-4xl">{f.emoji}</div>
            <h3 className="text-xl font-semibold text-grape-800">{f.title}</h3>
            <p className="text-sm text-ink/70">{f.text}</p>
          </div>
        ))}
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

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getBrand } from "@/lib/classroom";
import { NikudToggle } from "@/components/ui/nikud";

/** Centered card layout for login / onboarding screens. */
export async function PublicShell({ title, subtitle, emoji, step, children, wide = false }: { title: string; subtitle?: string; emoji?: string; step?: number; children: React.ReactNode; wide?: boolean }) {
  const brand = await getBrand();
  return (
    <main className="bg-world flex min-h-dvh flex-col items-center px-4 py-6">
      <Link href="/" className="mb-5">
        <Logo nameHe={brand.appNameHe} />
      </Link>
      {step && (
        <ol className="mb-4 flex items-center gap-1.5" aria-label={`שלב ${step} מתוך 6`}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <li key={i} className={`h-2.5 rounded-full transition-all ${i === step ? "w-8 bg-grape-500" : i < step ? "w-2.5 bg-leaf" : "w-2.5 bg-grape-200"}`} />
          ))}
        </ol>
      )}
      <section className={`card3d w-full ${wide ? "max-w-2xl" : "max-w-md"} animate-pop p-6 sm:p-8`}>
        <header className="mb-5 text-center">
          {emoji && <div className="animate-float mb-1 text-6xl">{emoji}</div>}
          <h1 className="text-3xl font-bold text-grape-800">{title}</h1>
          {subtitle && <p className="mt-1.5 text-ink/70">{subtitle}</p>}
        </header>
        {children}
      </section>
      <NikudToggle floating />
      <p className="mt-5 text-center text-sm text-ink/55">
        🔒 מרחב פרטי וסגור למשפחות הכיתה בלבד · <Link href="/privacy" className="underline">פרטיות</Link> · <Link href="/terms" className="underline">תנאים</Link>
      </p>
    </main>
  );
}

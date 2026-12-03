export const metadata={manifest:"/class-manifest.webmanifest"};
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Heartbeat } from "@/components/ui/pwa";
import { requireZone } from "@/lib/auth/session";
import { getBrand } from "@/lib/classroom";
import { NikudToggle } from "@/components/ui/nikud";
import { enterChildModeAction, logoutAction } from "@/app/login/actions";

export default async function ParentLayout({ children }: { children: React.ReactNode }) {
  await requireZone("parent");
  const brand = await getBrand();
  return (
    <div className="bg-world min-h-dvh pb-10">
      <header className="sticky top-0 z-30 border-b-2 border-white/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-3 py-2">
          <Link href="/parent"><Logo nameHe={brand.appNameHe} size="sm" /></Link>
          <nav className="flex flex-wrap items-center gap-1.5 text-sm font-bold">
            <NikudToggle />
            <Link href="/parent" className="chip">🏠 ראשי</Link>
            <Link href="/parent/vacations" className="chip">📅 לוח חופשות</Link>
            <Link href="/parent/settings" className="chip">⚙️ הגדרות</Link>
            <form action={logoutAction}><button className="chip cursor-pointer">יציאה</button></form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-3 pt-4">
        <form action={enterChildModeAction} className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-3xl bg-gradient-to-l from-grape-500 to-candy p-3 text-white shadow-pop">
          <span className="font-display text-lg font-semibold">מוסרים את המכשיר לילד/ה? 👉</span>
          <button className="btn3d btn-sun btn-sm">כניסה לעולם במצב ילדים 🚀</button>
        </form>
        {children}
      </div>
      <Heartbeat />
    </div>
  );
}

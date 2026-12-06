import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Heartbeat } from "@/components/ui/pwa";
import { logoutAction } from "@/app/login/actions";
import { NikudToggle } from "@/components/ui/nikud";

export type NavItem = { href: string; label: string; emoji: string };

/** Shared chrome for the teacher and admin zones. */
export function StaffShell({ brandName, zoneLabel, nav, userName, children, extra }: { brandName: string; zoneLabel: string; nav: NavItem[]; userName: string; children: React.ReactNode; extra?: NavItem[] }) {
  return (
    <div className="min-h-dvh overflow-x-clip bg-grape-50/60">
      <header className="sticky top-0 z-30 border-b border-grape-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2">
          <div className="flex items-center gap-2">
            <Logo nameHe={brandName} size="sm" />
            <span className="rounded-lg bg-ink px-2 py-0.5 text-xs font-bold text-white">{zoneLabel}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="hidden text-ink/60 sm:inline">{userName}</span>
            <NikudToggle />
            {extra?.map((e) => <Link prefetch={false} key={e.href} href={e.href} className="chip">{e.emoji} {e.label}</Link>)}
            <form action={logoutAction}><button className="chip cursor-pointer">יציאה</button></form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 pb-2" aria-label="ניווט">
          {nav.map((n) => (
            <Link prefetch={false} key={n.href} href={n.href} className="whitespace-nowrap rounded-xl bg-grape-50 px-3 py-1.5 text-sm font-bold text-grape-800 hover:bg-grape-100">
              {n.emoji} {n.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5">{children}</main>
      <Heartbeat />
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-grape-100 bg-white p-4 shadow-soft ${className}`}>
      {title && <h2 className="mb-3 text-xl font-bold text-grape-800">{title}</h2>}
      {children}
    </section>
  );
}

export function Metric({ emoji, label, value, hint }: { emoji: string; label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-3xl border border-grape-100 bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-ink/60">{label}</span>
        <span className="text-2xl">{emoji}</span>
      </div>
      <div className="font-display text-4xl font-bold text-grape-700">{value}</div>
      {hint && <div className="text-xs text-ink/50">{hint}</div>}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/world", label: "בית", emoji: "🏠", exact: true },
  { href: "/world/classroom", label: "הכיתה", emoji: "🏫" },
  { href: "/world/map", label: "מפה", emoji: "🗺️" },
  { href: "/world/games", label: "משחקים", emoji: "🎮" },
  { href: "/world/pet", label: "החיה שלי", emoji: "🐣" },
  { href: "/world/stories", label: "סיפורים", emoji: "📚" },
];

export function WorldNav() {
  const path = usePathname();
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]" aria-label="ניווט ראשי">
      <ul className="mx-auto flex max-w-xl items-stretch justify-between rounded-3xl border-2 border-white bg-white/95 p-1.5 shadow-pop backdrop-blur">
        {ITEMS.map((it) => {
          const active = it.exact ? path === it.href : path.startsWith(it.href);
          return (
            <li key={it.href} className="flex-1">
              <Link href={it.href} aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center rounded-2xl py-1.5 transition-all ${active ? "bg-grape-500 text-white shadow-[0_4px_0_#3a157a] -translate-y-1.5" : "text-grape-800"}`}>
                <span className={`text-2xl ${active ? "animate-wiggle" : ""}`}>{it.emoji}</span>
                <span className="text-[0.7rem] font-bold leading-tight">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

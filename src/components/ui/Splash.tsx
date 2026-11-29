"use client";

import { useEffect, useState } from "react";
import { GrapeMark, splitName } from "@/components/brand/Logo";

/**
 * Animated splash shown once per browser session (and on every cold start of
 * the installed PWA). Pure CSS animation, removed from the DOM afterwards.
 */
export function Splash({ nameHe, slogan }: { nameHe: string; slogan: string }) {
  const [phase, setPhase] = useState<"hidden" | "show" | "leave">("hidden");
  useEffect(() => {
    try {
      if (sessionStorage.getItem("eshkol_splash")) return;
      sessionStorage.setItem("eshkol_splash", "1");
    } catch {
      return;
    }
    setPhase("show");
    const a = setTimeout(() => setPhase("leave"), 1700);
    const b = setTimeout(() => setPhase("hidden"), 2200);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);
  if (phase === "hidden") return null;
  const [main, sub] = splitName(nameHe);
  return (
    <div className={`bg-night fixed inset-0 z-[100] flex flex-col items-center justify-center gap-5 transition-opacity duration-500 ${phase === "leave" ? "opacity-0" : "opacity-100"}`} aria-hidden>
      <div className="animate-pop">
        <GrapeMark size={150} animated />
      </div>
      <div className="animate-pop font-display text-5xl font-bold text-white drop-shadow-lg" style={{ animationDelay: "250ms" }}>
        {main} {sub && <span className="rounded-2xl bg-sun px-3 py-1 text-3xl text-ink">{sub}</span>}
      </div>
      <p className="animate-pop px-6 text-center text-lg text-white/85" style={{ animationDelay: "500ms" }}>
        {slogan}
      </p>
    </div>
  );
}

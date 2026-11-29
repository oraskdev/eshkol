"use client";

/** Lazy confetti — the library only loads when something is celebrated. */
export async function celebrate(kind: "burst" | "birthday" = "burst") {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const confetti = (await import("canvas-confetti")).default;
  const colors = ["#7c3aed", "#ff5fa2", "#35b8ff", "#ffc531", "#2fcf6f", "#ff8a3d"];
  if (kind === "burst") {
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.65 }, colors });
    return;
  }
  const end = Date.now() + 1800;
  (function frame() {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors });
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

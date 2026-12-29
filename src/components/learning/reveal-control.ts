import type { FocusEvent } from "react";

export function revealControl({ target }: FocusEvent<HTMLElement>) {
  if (!target.matches("a:focus-visible, summary:focus-visible, button:focus-visible")) return;
  // Wait for native tab scrolling before checking for the fixed mobile dock.
  requestAnimationFrame(() => {
    if (target !== document.activeElement) return;
    const bounds = target.getBoundingClientRect();
    const dock = document.querySelector(".portal-dock")?.getBoundingClientRect();
    const bottom = dock?.height ? dock.top : window.innerHeight;
    if (bounds.top < 80 || bounds.bottom > bottom - 6) {
      target.scrollIntoView({ block: "center", behavior: "instant" });
    }
  });
}

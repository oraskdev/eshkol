"use client";

/**
 * The site-wide floating accessibility button is hidden inside the growth workspace
 * (it covered KPI cards on narrow screens). This in-flow button opens the same menu,
 * so every accessibility option stays reachable by keyboard, touch and screen reader.
 */
export function AccessButton() {
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => window.dispatchEvent(new Event("kita-open-access"))}>
      <span aria-hidden>◐</span> נגישות
    </button>
  );
}

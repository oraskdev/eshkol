"use client";
import { useEffect } from "react";
import { consentEvent, readTrafficChoice } from "@/lib/site-preferences";

type Layer = unknown[];
declare global { interface Window { dataLayer?: Layer; kitaLoadClarity?: () => void } }

/** Passes later consent changes (allow / essential only) to Google Consent Mode and starts Clarity on allow. */
export function GoogleTagManager() {
  useEffect(() => {
    function update() {
      // Clarity starts only once measurement is allowed; it is defined only on public pages.
      if (readTrafficChoice() === "allow") window.kitaLoadClarity?.();
      if (!window.dataLayer) return;
      // gtag() must push the Arguments object, not an array.
      (function gtag(..._a: unknown[]) { window.dataLayer!.push(arguments); })(
        "consent", "update", { analytics_storage: readTrafficChoice() === "allow" ? "granted" : "denied" });
    }
    window.addEventListener(consentEvent, update);
    return () => window.removeEventListener(consentEvent, update);
  }, []);
  return null;
}

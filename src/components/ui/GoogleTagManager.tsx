"use client";
import { useEffect } from "react";
import { consentEvent, readTrafficChoice } from "@/lib/site-preferences";

type Layer = unknown[];
declare global { interface Window { dataLayer?: Layer } }

/** Passes later consent changes (allow / essential only) to Google Consent Mode. */
export function GoogleTagManager() {
  useEffect(() => {
    function update() {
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

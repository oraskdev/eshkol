"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { publicBrowsingPath } from "@/lib/public-site";
import { consentEvent, readTrafficChoice } from "@/lib/site-preferences";

export const GTM_ID = "GTM-P2L3XQ69";

type Layer = unknown[];
declare global { interface Window { dataLayer?: Layer } }

/**
 * Google Tag Manager, loaded only after the visitor chose "allow" for measurement and only
 * from a public page (never admin, account, reset or share pages). Consent Mode v2 starts
 * denied and is granted for analytics only; advertising storage stays denied.
 */
export function GoogleTagManager() {
  const path = usePathname();
  useEffect(() => {
    function gtag(..._args: unknown[]) { (window.dataLayer = window.dataLayer || []).push(arguments); }
    function apply() {
      const allowed = readTrafficChoice() === "allow";
      const loaded = !!document.getElementById("kita-gtm");
      if (loaded) {
        gtag("consent", "update", { analytics_storage: allowed ? "granted" : "denied" });
        return;
      }
      if (!allowed || !publicBrowsingPath(path)) return;
      gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
      gtag("consent", "update", { analytics_storage: "granted" });
      window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const s = document.createElement("script");
      s.id = "kita-gtm";
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
      document.head.appendChild(s);
    }
    apply();
    window.addEventListener(consentEvent, apply);
    return () => window.removeEventListener(consentEvent, apply);
  }, [path]);
  return null;
}

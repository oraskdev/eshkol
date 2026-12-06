"use client";
import { useEffect } from "react";
import { consentEvent, consentCookie, readTrafficChoice } from "@/lib/site-preferences";

export const GTM_ID = "GTM-P2L3XQ69";

/**
 * Inline head snippet for public pages. Consent Mode v2 defaults to denied for every storage
 * type; analytics storage is granted only when the visitor already chose "allow". Advertising
 * storage is always denied. Rendered on the server so Google's tag checker finds the container.
 */
export function gtmHeadSnippet() {
  return (
    "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}" +
    `var a=/(?:^|; )${consentCookie}=allow(?:;|$)/.test(document.cookie);` +
    "gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:a?'granted':'denied'});" +
    "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});" +
    "var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;" +
    `f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`
  );
}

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

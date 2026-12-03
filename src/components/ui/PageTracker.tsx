"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { publicBrowsingPath } from "@/lib/public-site";
import { consentEvent, readTrafficChoice } from "@/lib/site-preferences";

/** A visible, opted-in public page keeps presence alive without adding page views. */
export function PageTracker() {
  const path = usePathname();
  const firstPath = useRef(path);
  const leftEntry = useRef(false);
  useEffect(() => {
    if (path !== firstPath.current) leftEntry.current = true;
    if (!publicBrowsingPath(path)) return;
    let viewed = false;
    function report() {
      if (readTrafficChoice() !== "allow") { viewed = false; return; }
      if (document.visibilityState !== "visible") return;
      const kind = viewed ? "presence" : "view";
      viewed = true;
      let ref = "";
      try { if (!leftEntry.current && kind === "view" && document.referrer) ref = new URL(document.referrer).origin; } catch {}
      fetch("/api/track", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({path,kind,ref}), keepalive:true }).catch(() => {});
    }
    report();
    const timer = window.setInterval(report, 60_000);
    document.addEventListener("visibilitychange",report);
    window.addEventListener(consentEvent,report);
    return () => {window.clearInterval(timer); document.removeEventListener("visibilitychange",report); window.removeEventListener(consentEvent,report);};
  }, [path]);
  return null;
}

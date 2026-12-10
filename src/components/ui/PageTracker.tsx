"use client";
import { signal } from "@/lib/growth/client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { splitLocale } from "@/lib/i18n/config";
import { publicBrowsingPath } from "@/lib/public-site";
import { consentEvent, readTrafficChoice } from "@/lib/site-preferences";

/** A visible, opted-in public page keeps presence alive without adding page views. */
export function PageTracker() {
  const path = usePathname();
  const previousPublic = useRef<string|null>(null);
  const firstPath = useRef(path);
  const leftEntry = useRef(false);
  useEffect(() => {
    if (path !== firstPath.current) leftEntry.current = true;
    if (!publicBrowsingPath(splitLocale(path)[1])) {previousPublic.current=null;return;}
    let viewed = false;
    let visibleSince: number|null = null;
    function flush(){
      if(visibleSince===null)return;
      const seconds=Math.floor((performance.now()-visibleSince)/1000);
      if(seconds>0)signal("engaged-seconds",{seconds,path});
      visibleSince=null;
    }
    function installed(){signal("installed");}
    window.addEventListener("appinstalled",installed);
    window.addEventListener("pagehide",flush);
    function report() {
      if (readTrafficChoice() !== "allow") { viewed = false;visibleSince=null;previousPublic.current=null;return; }
      if (document.visibilityState !== "visible") {flush();return;}
      flush();visibleSince=performance.now();
      const kind = viewed ? "presence" : "view";
      viewed = true;
      let ref = "";
      try { if (!leftEntry.current && kind === "view" && document.referrer) ref = new URL(document.referrer).origin; } catch {}
      if(kind==="view"){
        const prev=previousPublic.current;
        if(!prev && !leftEntry.current){const q=new URLSearchParams(location.search);signal("entry",{ref,medium:q.get("utm_medium")??"",source:q.get("utm_source")??"",campaign:q.get("utm_campaign")??""});}
        else if(prev && prev!==path)signal("navigation",{previous:prev});
        previousPublic.current=path;
      }
      fetch("/api/track", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({path,kind,ref}), keepalive:true }).catch(() => {});
    }
    report();
    const timer = window.setInterval(report, 60_000);
    document.addEventListener("visibilitychange",report);
    window.addEventListener(consentEvent,report);
    return () => {flush();window.removeEventListener("appinstalled",installed);window.removeEventListener("pagehide",flush);window.clearInterval(timer); document.removeEventListener("visibilitychange",report); window.removeEventListener(consentEvent,report);};
  }, [path]);
  return null;
}

"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Reports page views to the internal, cookie-less visitors panel. */
export function PageTracker() {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    const ref = first.current ? document.referrer : "";
    first.current = false;
    const body = JSON.stringify({ path, ref });
    try {
      fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
    } catch {}
  }, [path]);
  return null;
}

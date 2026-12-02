"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export function LiveRefresh({updated}: {updated:string}) {
  const router = useRouter();
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    function refresh() { if (document.visibilityState === "visible") router.refresh(); }
    const timer = window.setInterval(refresh,30_000);
    document.addEventListener("visibilitychange",refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange",refresh); };
  },[auto,router]);
  return <div className="flex flex-wrap items-center gap-3 text-sm">
    <span>עודכן בשעה {updated}</span><button className="chip" onClick={() => router.refresh()}>רענון עכשיו</button>
    <label><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> רענון כל 30 שניות</label>
  </div>;
}

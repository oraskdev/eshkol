"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export function LiveRefresh({updated, defaultAuto = true, intervalMs = 30_000}: {updated:string; defaultAuto?:boolean; intervalMs?:number}) {
  const router = useRouter();
  const [auto, setAuto] = useState(defaultAuto);
  useEffect(() => {
    if (!auto) return;
    function refresh() { if (document.visibilityState === "visible") router.refresh(); }
    const timer = window.setInterval(refresh,intervalMs);
    document.addEventListener("visibilitychange",refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange",refresh); };
  },[auto,router,intervalMs]);
  return <div className="flex flex-wrap items-center gap-3 text-sm">
    <span>עודכן בשעה {updated}</span><button className="chip" onClick={() => router.refresh()}>רענון עכשיו</button>
    <label><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} /> רענון כל {Math.round(intervalMs/1000)} שניות</label>
  </div>;
}

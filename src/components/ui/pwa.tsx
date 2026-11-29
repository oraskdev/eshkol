"use client";

import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

/** Friendly "install the app" nudge. Hidden once installed or dismissed. */
export function InstallPrompt({ appName }: { appName: string }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try {
      dismissed = Number(localStorage.getItem("eshkol_install_dismissed") || 0) > Date.now() - 7 * 864e5;
    } catch {}
    if (standalone || dismissed) return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos) {
      setIos(true);
      setHidden(false);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (hidden) return null;
  const dismiss = () => {
    try {
      localStorage.setItem("eshkol_install_dismissed", String(Date.now()));
    } catch {}
    setHidden(true);
  };
  return (
    <div className="card3d no-print flex items-center gap-3 p-4">
      <span className="text-4xl animate-float">📲</span>
      <div className="flex-1">
        <p className="font-display text-lg font-semibold">מתקינים את {appName} במסך הבית</p>
        <p className="text-sm text-ink/70">
          {ios ? "לוחצים על כפתור השיתוף ⬆️ ואז על ״הוסף למסך הבית״." : "כניסה מהירה בלחיצה אחת, כמו אפליקציה אמיתית."}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {evt && (
          <button
            className="btn3d btn-sun btn-sm"
            onClick={async () => {
              await evt.prompt();
              await evt.userChoice;
              setHidden(true);
            }}
          >
            התקנה
          </button>
        )}
        <button className="text-sm text-ink/60 underline" onClick={dismiss}>
          לא עכשיו
        </button>
      </div>
    </div>
  );
}

/** Approximate "who is online" signal for the admin dashboard. */
export function Heartbeat() {
  useEffect(() => {
    const ping = () => {
      if (document.visibilityState === "visible") fetch("/api/heartbeat", { method: "POST" }).catch(() => {});
    };
    ping();
    const t = setInterval(ping, 60_000);
    return () => clearInterval(t);
  }, []);
  return null;
}

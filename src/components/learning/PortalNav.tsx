"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
const destinations = [
  ["/", "בית", "⌂"],
  ["/learn", "למידה", "▤"],
  ["/worksheets", "דפי עבודה", "▧"],
  ["/calendars", "לוח שנה", "▦"],
  ["/dashboard", "האזור שלי", "◎"],
] as const;
const more = [
  ["/kindergarten", "גנים וגננות"],
  ["/teachers", "מורים"],
  ["/parents", "הורים"],
  ["/students", "סטודנטים"],
  ["/games", "משחקים"],
  ["/bagrut", "בגרויות"],
  ["/psychometric", "פסיכומטרי"],
  ["/tools", "כלים"],
  ["/magazine", "מגזין"],
  ["/news", "חדשות"],
  ["/custom-apps", "אפליקציות לכיתות ולגנים"],
];
type InstallEvent = Event & { prompt: () => Promise<void> };
export function PortalNav() {
  const path = usePathname(),
    menu = useRef<HTMLDialogElement>(null),
    [install, setInstall] = useState<InstallEvent | null>(null);
  useEffect(() => {
    menu.current?.close();
  }, [path]);
  useEffect(() => {
    const ready = (ev: Event) => {
      ev.preventDefault();
      setInstall(ev as InstallEvent);
    };
    const done = () => setInstall(null);
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  const current = (url: string) =>
    path === url || (url !== "/" && path.startsWith(url + "/"));
  return (
    <>
      <header className="portal-top">
        <div>
          <Link href="/" aria-label="KitaAlef — דף הבית">
            <Wordmark />
          </Link>
          <nav aria-label="ניווט ראשי">
            {[
              ...destinations.slice(1, 4),
              ["/magazine", "מגזין"],
              ["/news", "חדשות"],
            ].map(([u, t]) => (
              <Link
                key={u}
                href={u}
                aria-current={current(u) ? "page" : undefined}
              >
                {t}
              </Link>
            ))}
          </nav>
          <span className="top-tools">
            <button
              aria-label="תפריט נגישות"
              aria-haspopup="dialog"
              onClick={() =>
                window.dispatchEvent(new Event("kita-open-access"))
              }
            >
              <span aria-hidden>◐</span>
            </button>
            <Link href="/learn#catalog-search" aria-label="חיפוש בספרייה">
              ⌕
            </Link>
            <button
              onClick={() => menu.current?.showModal()}
              aria-label="פתיחת תפריט"
              aria-haspopup="dialog"
            >
              ☰
            </button>
          </span>
        </div>
      </header>
      <nav className="portal-dock" aria-label="יעדים ראשיים">
        {destinations.map(([u, t, i]) => (
          <Link key={u} aria-current={current(u) ? "page" : undefined} href={u}>
            <span aria-hidden>{i}</span>
            {t}
          </Link>
        ))}
      </nav>
      <dialog
        className="portal-dialog portal-directory"
        ref={menu}
        aria-label="תפריט האתר"
      >
        <button
          type="button"
          className="sheet-close"
          onClick={() => menu.current?.close()}
          aria-label="סגירת התפריט"
        >
          ×
        </button>
        <h2>גלו את KitaAlef</h2>
        <div>
          {more.map(([u, t]) => (
            <Link href={u} key={u} onClick={() => menu.current?.close()}>
              {t}
            </Link>
          ))}
        </div>
        <Link href="/dashboard">האזור האישי שלי ←</Link>
        <details>
          <summary>הוספה למסך הבית</summary>
          {install ? (
            <button
              onClick={async () => {
                await install.prompt();
                setInstall(null);
              }}
            >
              התקנת האפליקציה
            </button>
          ) : (
            <p>
              ב־Safari באייפון בחרו שיתוף ואז ״הוסף למסך הבית״. ב־Chrome
              באנדרואיד פתחו את תפריט הדפדפן ובחרו ״התקנה״ או ״הוספה למסך הבית״,
              אם האפשרות זמינה.
            </p>
          )}
        </details>
      </dialog>
    </>
  );
}

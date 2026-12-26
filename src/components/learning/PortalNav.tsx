"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { PortalIcon } from "./PortalIcon";
import { stripLocale, useLocale, useNativeFrame, useSiteHref, useT } from "@/lib/i18n/client";
import { arrowOf, LOCALES, LOCALE_NAMES, localePath } from "@/lib/i18n/config";
const destinations = [
  ["/", "בית", "house"],
  ["/learn", "למידה", "book-open"],
  ["/worksheets", "דפי עבודה", "files"],
  ["/calendars", "לוח שנה", "calendar-days"],
  ["/dashboard", "האזור שלי", "circle-user-round"],
] as const;
const more = [
  ["/kindergarten", "גנים וגננות"],
  ["/coloring", "דפי צביעה לגן"],
  ["/teachers", "מורים"],
  ["/tutors", "מורים פרטיים"],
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
  const path = stripLocale(usePathname()),
    t = useT(),
    locale = useLocale(),
    native = useNativeFrame(),
    href = useSiteHref(),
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
          <Link href={href("/")} aria-label={"KitaAlef — " + t("דף הבית")}>
            <Wordmark />
          </Link>
          <nav aria-label={t("ניווט ראשי")}>
            {[
              destinations[1],
              ["/games", "משחקים"],
              ...destinations.slice(2, 4),
              ["/magazine", "מגזין"],
              ["/news", "חדשות"],
            ].map(([u, label]) => (
              <Link
                key={u}
                href={href(u)}
                aria-current={current(u) ? "page" : undefined}
              >
                {t(label)}
              </Link>
            ))}
          </nav>
          <span className="top-tools">
            <button
              aria-label={t("תפריט נגישות")}
              aria-haspopup="dialog"
              onClick={() =>
                window.dispatchEvent(new Event("kita-open-access"))
              }
            >
              <PortalIcon name="accessibility" />
            </button>
            <Link href={href("/learn") + "#catalog-search"} aria-label={t("חיפוש בספרייה")}>
              <PortalIcon name="search" />
            </Link>
            <button
              onClick={() => menu.current?.showModal()}
              aria-label={t("פתיחת תפריט")}
              aria-haspopup="dialog"
            >
              <PortalIcon name="menu" />
            </button>
          </span>
        </div>
      </header>
      <nav className="portal-dock" aria-label={t("יעדים ראשיים")}>
        {destinations.map(([u, label, i]) => (
          <Link key={u} aria-current={current(u) ? "page" : undefined} href={href(u)}>
            <PortalIcon name={i} />
            {t(label)}
          </Link>
        ))}
      </nav>
      <dialog
        className="portal-dialog portal-directory"
        ref={menu}
        aria-label={t("תפריט האתר")}
      >
        <button
          type="button"
          className="sheet-close"
          onClick={() => menu.current?.close()}
          aria-label={t("סגירת התפריט")}
        >
          ×
        </button>
        <h2>{t("גלו את KitaAlef")}</h2>
        <div>
          {more.map(([u, label]) => (
            <Link href={href(u)} key={u} onClick={() => menu.current?.close()}>
              {t(label)}
            </Link>
          ))}
        </div>
        <nav className="language-switch" aria-label={t("שפת האתר")}>
          {LOCALES.map((l) => (
            <a key={l} href={native && l === locale ? path : localePath(l, path)} hrefLang={l} lang={l} aria-current={l === locale ? "true" : undefined}>
              {LOCALE_NAMES[l]}
            </a>
          ))}
        </nav>
        <Link href="/dashboard">{t("האזור האישי שלי")} {arrowOf(locale)}</Link>
        <details>
          <summary>{t("הוספה למסך הבית")}</summary>
          {install ? (
            <button
              onClick={async () => {
                await install.prompt();
                setInstall(null);
              }}
            >
              {t("התקנת האפליקציה")}
            </button>
          ) : (
            <p>
              {t("ב־Safari באייפון בחרו שיתוף ואז ״הוסף למסך הבית״. ב־Chrome באנדרואיד פתחו את תפריט הדפדפן ובחרו ״התקנה״ או ״הוספה למסך הבית״, אם האפשרות זמינה.")}
            </p>
          )}
        </details>
      </dialog>
    </>
  );
}

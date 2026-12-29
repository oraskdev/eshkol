"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { PortalIcon } from "./PortalIcon";
import { RememberPage } from "./Continue";
import "./auth.css";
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
/** Keeps a returning visitor signed in: once a day the session's 60 days start again. */
function useFreshSession(signedIn: boolean) {
  useEffect(() => {
    if (!signedIn) return;
    const key = "kita_session_day", today = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem(key) === today) return;
      localStorage.setItem(key, today);
    } catch {
      return;
    }
    void fetch("/api/learning/auth", { cache: "no-store" }).catch(() => {});
  }, [signedIn]);
}
export function PortalNav({ signedIn = false }: { signedIn?: boolean }) {
  const here = usePathname(),
    path = stripLocale(here),
    t = useT(),
    locale = useLocale(),
    native = useNativeFrame(),
    href = useSiteHref(),
    menu = useRef<HTMLDialogElement>(null),
    [install, setInstall] = useState<InstallEvent | null>(null);
  useFreshSession(signedIn);
  // Signing up returns to the page the visitor was reading.
  const from = ["/", "/join", "/dashboard"].includes(path) ? "" : "next=" + encodeURIComponent(here);
  const join = href("/join") + (from ? "?" + from : ""),
    login = href("/join") + "?" + (from ? from + "&" : "") + "mode=login";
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
      <RememberPage />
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
            {signedIn ? (
              <Link className="top-account" href="/dashboard" prefetch={false}>{t("האזור שלי")}</Link>
            ) : path !== "/join" && (
              <>
                <Link className="top-login" href={login} prefetch={false}>{t("כניסה")}</Link>
                <Link className="top-account" href={join} prefetch={false}>{t("הרשמה")}<span>{" " + t("חינם")}</span></Link>
              </>
            )}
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
        {signedIn ? (
          <Link className="menu-account" href="/dashboard" prefetch={false}>{t("האזור האישי שלי")} {arrowOf(locale)}</Link>
        ) : (
          <p className="menu-account">
            <Link className="join-go" href={join} prefetch={false}>{t("הרשמה חינם")}</Link>
            <Link href={login} prefetch={false}>{t("כבר יש לי חשבון")}</Link>
          </p>
        )}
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

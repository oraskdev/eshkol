import "./market.css";
import "@/components/learning/library.css";
import { Wordmark } from "@/components/brand/Wordmark";
import { CookieSettingsButton } from "@/components/ui/SitePreferences";
import "@/components/learning/portal.css";
import "@/components/learning/home.css";
import { PortalNav } from "@/components/learning/PortalNav";
import Link from "next/link";
import { cookies } from "next/headers";
import { getT } from "@/lib/i18n/server";
import { learningCookie } from "@/lib/learning/access";

export async function SiteFrame({ children }: { children: React.ReactNode }) {
  const [t, jar] = await Promise.all([getT(), cookies()]);
  // The cookie lives exactly as long as the session, so no database read is needed on public pages.
  const signedIn = jar.has(learningCookie);
  return (
    <div className="market portal" data-no-nikud>
      <a className="skip-content" href="#site-content">
        {t("דילוג לתוכן")}
      </a>
      <PortalNav signedIn={signedIn} />
      <main id="site-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="market-footer">
        <Link href="/" className="market-wordmark" dir="ltr">
          <Wordmark />
        </Link>
        <Link href="/about">{t("על KitaAlef")}</Link>
        {signedIn ? <Link href="/dashboard" prefetch={false}>{t("האזור שלי")}</Link> : <Link href="/join" prefetch={false}>{t("הרשמה חינם או כניסה")}</Link>}
        <Link id="contact-entry" href="/custom-apps#contact">
          {t("אפליקציות לכיתות ולגנים")}
        </Link>
        <Link href="/tutors">{t("מורים פרטיים")}</Link>
        <Link href="/cookies">{t("מדיניות עוגיות")}</Link>
        <CookieSettingsButton />
        <Link href="/accessibility">{t("הצהרת נגישות")}</Link>
        <Link href="/login">{t("כניסה לכיתה הפרטית")}</Link>
        <Link href="/invite">{t("יש לי קוד הזמנה")}</Link>
        <Link href="/privacy">{t("פרטיות")}</Link>
        <Link href="/terms">{t("תנאי שימוש")}</Link>
      </footer>
    </div>
  );
}

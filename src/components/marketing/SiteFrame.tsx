import "./market.css";
import "@/components/learning/library.css";
import { Wordmark } from "@/components/brand/Wordmark";
import { CookieSettingsButton } from "@/components/ui/SitePreferences";
import "@/components/learning/portal.css";
import "@/components/learning/home.css";
import "@/components/learning/worksheet-preview.css";
import { PortalNav } from "@/components/learning/PortalNav";
import Link from "next/link";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="market portal" data-no-nikud>
      <a className="skip-content" href="#site-content">
        דילוג לתוכן
      </a>
      <PortalNav />
      <main id="site-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="market-footer">
        <Link href="/" className="market-wordmark" dir="ltr">
          <Wordmark />
        </Link>
        <Link id="contact-entry" href="/custom-apps#contact">
          אפליקציות לכיתות ולגנים
        </Link>
        <Link href="/cookies">מדיניות עוגיות</Link>
        <CookieSettingsButton />
        <Link href="/accessibility">הצהרת נגישות</Link>
        <Link href="/login">כניסה לכיתה הפרטית</Link>
        <Link href="/invite">יש לי קוד הזמנה</Link>
        <Link href="/privacy">פרטיות</Link>
        <Link href="/terms">תנאי שימוש</Link>
      </footer>
    </div>
  );
}

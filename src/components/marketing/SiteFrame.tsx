import "./market.css";
import "@/components/learning/library.css";
import { Wordmark } from "@/components/brand/Wordmark";
import { CookieSettingsButton } from "@/components/ui/SitePreferences";
import Link from "next/link";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="market" data-no-nikud>
      <a className="skip-content" href="#site-content">דילוג לתוכן</a>
      <header className="market-bar">
        <Link href="/" className="market-wordmark" aria-label="KitaAlef — דף הבית" dir="ltr"><Wordmark /></Link>
        <nav aria-label="ניווט באתר">
          <Link href="/learn">למידה</Link><Link href="/worksheets">דפי עבודה</Link><Link href="/kindergarten">הגן</Link>
          <Link href="/magazine">מגזין</Link><Link href="/news">חדשות</Link><Link href="/calendars">לוחות שנה</Link><Link href="/custom-apps">אפליקציה לכיתה ולגן</Link>
        </nav>
        <Link className="market-login" href="/dashboard">האזור שלי</Link>
      </header>
      <main id="site-content" tabIndex={-1}>{children}</main>
      <footer className="market-footer">
        <Link href="/" className="market-wordmark" dir="ltr"><Wordmark /></Link>
        <Link id="contact-entry" href="/custom-apps#contact">אפליקציות לכיתות ולגנים</Link><CookieSettingsButton /><Link href="/accessibility">הצהרת נגישות</Link><Link href="/login">כניסה לכיתה הפרטית</Link><Link href="/invite">יש לי קוד הזמנה</Link><Link href="/privacy">פרטיות</Link><Link href="/terms">תנאי שימוש</Link>
      </footer>
    </div>
  );
}

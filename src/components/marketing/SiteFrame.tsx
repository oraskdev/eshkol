import "./market.css";
import Link from "next/link";

export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="market" data-no-nikud>
      <header className="market-bar">
        <Link href="/" className="market-wordmark" aria-label="KitaAlef — דף הבית" dir="ltr">Kita<span>Alef</span></Link>
        <nav aria-label="ניווט באתר">
          <Link href="/class-committee-ideas">רעיונות לוועד</Link>
          <Link href="/about">איך זה עובד</Link>
          <Link href="/#contact">יצירת קשר</Link>
        </nav>
        <Link className="market-login" href="/login">כניסה למשפחות</Link>
      </header>
      <main>{children}</main>
      <footer className="market-footer">
        <Link href="/" className="market-wordmark" dir="ltr">Kita<span>Alef</span></Link>
        <Link href="/invite">יש לי קוד הזמנה</Link><Link href="/privacy">פרטיות</Link><Link href="/terms">תנאי שימוש</Link>
      </footer>
    </div>
  );
}

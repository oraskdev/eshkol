import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { OPERATOR, SALES, publicMetadata } from "@/lib/public-site";
export const metadata = publicMetadata(
  "/news/editorial",
  "מערכת KitaNews · מקורות, בעלות ותיקונים",
  "איך מערכת החדשות בוחרת מקורות ומפרסמת עדכונים.",
);
export default function Page() {
  return (
    <SiteFrame>
      <article className="library">
        <h1>המערכת, המקורות והתיקונים</h1>
        <h2>מי מפרסם?</h2>
        <p>
          האתר מופעל בידי {OPERATOR}. מערכת KitaNews היא השם של ערוץ העדכונים
          באתר. כתבות החדשות וההצעה המסחרית להקמת אפליקציות מופיעות במדורים
          נפרדים.
        </p>
        <h2>איך נבדקת ידיעה?</h2>
        <p>
          הסורק משווה פרטי הפצה של תוכנות המשמשות בהוראה לרשומת ההפצה המסוימת
          ולתג הגרסה במאגר הרשמי. אלו בדיקות של אותו מקור ראשוני. הן אינן אישור
          עצמאי של אדם. לכל ידיעה מצורפים מקורות ותאריך.
        </p>
        <h2>שימוש באוטומציה</h2>
        <p>
          ידיעות הפצה נכתבות בכללים קבועים וכוללות הצעה מקורית להתנסות. חדשות
          חירום, מידע על ילדים וטענות רפואיות אינן מתפרסמות אוטומטית. מדריכי
          המגזין נכתבו בסיוע בינה מלאכותית ומוצגים כפעילויות והתנסויות.
        </p>
        <h2 id="corrections">פנייה ובקשת תיקון</h2>
        <p>
          אפשר לכתוב למערכת, לצרף את כתובת העמוד, לציין את המשפט המדובר ולהפנות
          למקור. אין צורך לצרף שם של ילד או מידע כיתתי.
        </p>
        <a
          href={
            "mailto:" +
            SALES +
            "?subject=" +
            encodeURIComponent("בקשת תיקון באתר KitaAlef")
          }
        >
          {SALES}
        </a>
        <p>
          <Link href="/privacy">מדיניות פרטיות</Link>
        </p>
      </article>
    </SiteFrame>
  );
}

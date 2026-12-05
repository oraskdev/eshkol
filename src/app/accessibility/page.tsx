import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { publicMetadata, SALES } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const generateMetadata = () => localizedMetadata("/accessibility", (t) => publicMetadata("/accessibility",t("הצהרת נגישות ודרכי פנייה | KitaAlef"),t("התאמות נגישות באתר כיתה אלף קום, שימוש במקלדת ובתפריט הנגישות ודרך לדווח על קושי.")));
export default async function Accessibility() {
  const t = await getT();
  return <SiteFrame><article className="market-article"><h1>{t("הצהרת נגישות")}</h1>
    <p>{t("כיתה אלף קום מפעילה את KitaAlef ופועלת להנגשת המידע והשירות. עודכן ב־2 בדצמבר 2026.")}</p>
    <h2>{t("איך להשתמש באתר")}</h2><p>{t("אפשר לנווט בדפי המידע באמצעות Tab ו־Shift+Tab, לעבור ישירות לתוכן באמצעות הקישור הראשון במקלדת ולסגור את תפריט הנגישות באמצעות Escape. בתפריט ניתן להגדיל טקסט, להדגיש קישורים, להגביר ניגודיות ולהפחית תנועה. העדפות אלו נשמרות בדפדפן.")}</p>
    <h2>{t("תנועה ומשחקים")}</h2><p>{t("דף הבית מכבד את הגדרת הפחתת התנועה במכשיר. חלק מהפעילויות במרחב הכיתה כוללות מחוות, ציורים או משימות בזמן קצוב. אם פעילות מסוימת מקשה על ההשתתפות, אפשר לבקש דרך חלופית לקבל את המידע או לבצע את הפעילות.")}</p>
    <h2>{t("דיווח על קושי ובקשת סיוע")}</h2><p>{t("כתבו לכיתה אלף קום בכתובת")} <a dir="ltr" href={`mailto:${SALES}?subject=Accessibility`}>{SALES}</a>. {t("כתובת העמוד, תיאור הפעולה וסוג המכשיר יעזרו לנו לבדוק את הפנייה. אפשר לציין איך נוח שנחזור אליכם.")}</p>
    <Link href="/">{t("חזרה לדף הבית")}</Link>
  </article></SiteFrame>;
}

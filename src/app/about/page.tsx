import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { publicMetadata, SALES } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { arrowOf } from "@/lib/i18n/config";

export const generateMetadata = () => localizedMetadata("/about", (t) => publicMetadata("/about", t("איך מקימים מרחב דיגיטלי פרטי לכיתה? | KitaAlef"), t("מדריך לוועד הכיתה על בחירת פעילות, הזמנת המשפחות ושמירה על פרטיות הילדים. כך מתחילים לתכנן את האפליקציה הכיתתית שלכם.")));

export default async function About() {
  const t = await getT();
  const arrow = arrowOf(t.locale);
  return <SiteFrame><article className="market-article">
    <h1>{t("איך מקימים מרחב דיגיטלי לכיתה?")}</h1>
    <p className="market-lead">{t("מתחילים במה שהייתם רוצים שיקרה בין הילדים. לכיתה חדשה זו יכולה להיות היכרות עם החברים. בכיתה שכבר מכירה, אפשר לבחור משימה משותפת או מסורת לימי הולדת.")}</p>
    <h2>{t("מה הוועד צריך להכין?")}</h2><p>{t("לפנייה הראשונה מספיק לציין את שכבת הגיל, מספר הילדים ומה אתם רוצים לחגוג. בשיחה נבחר יחד את הפעילות ונברר את העלות ואת מועד ההקמה. את שמות הילדים והתמונות שלהם אפשר להשאיר מחוץ לפנייה.")}</p>
    <h2>{t("מי מכין את הפעילות הראשונה?")}</h2><p>{t("הוועד בוחר אירוע ומספר מה מעניין את התלמידים. בהצעה נפרט אילו חומרים יוכנו עבורכם, מה תוכלו להביא בעצמכם ומי ירכז את ההזמנות. דוגמה שאפשר להעביר לוועד כבר עכשיו היא")} <Link href="/activities/first-grade-app">{t("משחק היכרות באפליקציה לכיתה א׳")}</Link>.</p>
    <h2>{t("איך המשפחות מצטרפות?")}</h2><p>{t("לאחר הקמת המרחב, כל משפחה מקבלת קוד הזמנה אישי. ההורה נכנס, בוחר דמות מצוירת ומחליט אם לשתף אותה עם הכיתה. אפשר להשתתף גם בלי להעלות תמונה.")}</p>
    <h2>{t("מה פרטי ומה משותף?")}</h2><p>{t("משחקים, סיפורים וימי הולדת מחכים בתוך המרחב הסגור. ההורה רואה את ההתקדמות האישית של הילד שלו. התמונות המקוריות נשמרות בגישה מוגבלת, ובמשחקים מופיעות דמויות מצוירות. החוויה לילדים נקייה מפרסומות ומרכישות.")}</p>
    <h2>{t("רוצים לבדוק התאמה לכיתה שלכם?")}</h2><p>{t("כתבו לנו ל־")}<a dir="ltr" href={`mailto:${SALES}`}>{SALES}</a> {t("או השאירו פנייה באתר.")}</p>
    <Link className="market-button" href="/custom-apps#contact">{t("לפנייה בשם ועד הכיתה")} {arrow}</Link>
  </article></SiteFrame>;
}

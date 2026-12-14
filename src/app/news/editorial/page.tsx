import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { OPERATOR, SALES, publicMetadata } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
export const generateMetadata = () =>
  localizedMetadata("/news/editorial", (t) =>
    publicMetadata(
      "/news/editorial",
      t("מערכת KitaNews · מקורות, בעלות ותיקונים"),
      t("איך מערכת החדשות בוחרת מקורות ומפרסמת עדכונים."),
    ),
  );
export default async function Page() {
  const t = await getT();
  return (
    <SiteFrame>
      <article className="library">
        <h1>{t("המערכת, המקורות והתיקונים")}</h1>
        <p lang="en" dir="ltr">KitaAlef Team</p>
        <h2>{t("מי מפרסם?")}</h2>
        <p>
          {t("האתר מופעל בידי")} {t(OPERATOR)}.{" "}
          {t("מערכת KitaNews היא השם של ערוץ העדכונים באתר. כתבות החדשות וההצעה המסחרית להקמת אפליקציות מופיעות במדורים נפרדים.")}
        </p>
        <h2>{t("איך נבדקת ידיעה?")}</h2>
        <p>
          {t("הסורק משווה פרטי הפצה של תוכנות המשמשות בהוראה לרשומת ההפצה המסוימת ולתג הגרסה במאגר הרשמי. אלו בדיקות של אותו מקור ראשוני. הן אינן אישור עצמאי של אדם. הפניות מערוצי RSS עוברות לעורך. לפני פרסום כתבה המבוססת עליהן העורך נדרש לבדוק מקור נוסף ולנסח את הידיעה מחדש. לכל ידיעה מצורפים מקורות ותאריך.")}
        </p>
        <h2>{t("שימוש באוטומציה")}</h2>
        <p>
          {t("ידיעות הפצה נכתבות בכללים קבועים וכוללות הצעה מקורית להתנסות. חדשות חירום, מידע על ילדים וטענות רפואיות אינן מתפרסמות אוטומטית. מדריכי המגזין נכתבו בסיוע בינה מלאכותית ומוצגים כפעילויות והתנסויות.")}
        </p>
        <h2 id="corrections">{t("פנייה ובקשת תיקון")}</h2>
        <p>
          {t("אפשר לכתוב למערכת, לצרף את כתובת העמוד, לציין את המשפט המדובר ולהפנות למקור. אין צורך לצרף שם של ילד או מידע כיתתי.")}
        </p>
        <a
          href={
            "mailto:" +
            SALES +
            "?subject=" +
            encodeURIComponent(t("בקשת תיקון באתר KitaAlef"))
          }
        >
          {SALES}
        </a>
        <p>
          <Link href="/privacy">{t("מדיניות פרטיות")}</Link>
        </p>
      </article>
    </SiteFrame>
  );
}

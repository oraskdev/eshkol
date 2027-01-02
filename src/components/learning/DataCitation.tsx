import { findTeachingSource } from "@/lib/learning/teaching-source";
import { findIndicatorSource } from "@/lib/learning/indicator-source";
import { findTextSource } from "@/lib/learning/text-source";
export function DataCitation({
  slug,
  topic,
  lang,
}: {
  slug: string;
  topic?: string;
  lang?: string;
}) {
  const teaching = findTeachingSource(slug, topic);
  if (teaching)
    return (
      <aside aria-label={lang === "ar" ? "مصدر للتوسّع" : "מקור להרחבה"}>
        <h2>{lang === "ar" ? "للقراءة الإضافية" : "לקריאה נוספת"}</h2>
        <p>{teaching.scope}</p>
        <a href={teaching.url}>
          {teaching.issuer} · {teaching.title}
        </a>
        {slug === "ar-24-hour-clock-afternoon" && (
          <p>
            <a href="https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study/national-curriculum-in-england-mathematics-programmes-of-study" hrefLang="en">قراءة الوقت في منهج الرياضيات للصف الثالث في إنجلترا</a>
            {" · "}
            <a href="https://www.nist.gov/pml/time-and-frequency-division/times-day-faqs" hrefLang="en">شرح الظهر ومنتصف الليل من معهد NIST</a>
          </p>
        )}
      </aside>
    );
  const text = findTextSource(slug, topic);
  if (text)
    return (
      <aside aria-label="מקור הטקסט">
        <h2>לקריאה במקור</h2>
        <p>
          {text.reference}. המובאות מובאות ללא ניקוד מתוך נוסח וסטמינסטר של כתב
          יד לנינגרד. השאלות והפירושים בדף נכתבו בכיתה אלף.
        </p>
        <a href={text.url}>טקסט המקרא במאגר Open Scriptures</a>
        {" · "}
        <a href={text.licenseUrl}>פרטי המהדורה ונחלת הכלל</a>
      </aside>
    );
  const source = findIndicatorSource(slug);
  if (!source) return null;
  return (
    <aside aria-label="מקור הנתונים">
      <h2>מקור והגדרת המדד</h2>
      <p>
        הנתונים על ישראל מאת {source.label} מופצים במאגר מדדי הפיתוח העולמיים של
        הבנק העולמי. המספרים עוגלו לצורכי הלימוד. הדמויות והמקרים המתוארים
        בתרגילים נכתבו לצורך הפעילות.
      </p>
      <p>
        <a href={source.url}>
          טבלת הנתונים וההגדרה · <bdi>{source.code}</bdi>
        </a>{" "}
        ·{" "}
        <a href={source.licenseUrl}>
          <bdi>{source.license}</bdi>
        </a>
      </p>
    </aside>
  );
}

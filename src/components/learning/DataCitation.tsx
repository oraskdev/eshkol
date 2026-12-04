import { findTeachingSource } from "@/lib/learning/teaching-source";
import { findIndicatorSource } from "@/lib/learning/indicator-source";
import { findTextSource } from "@/lib/learning/text-source";
export function DataCitation({
  slug,
  topic,
}: {
  slug: string;
  topic?: string;
}) {
  const teaching = findTeachingSource(slug, topic);
  if (teaching)
    return (
      <aside aria-label="מקור להרחבה">
        <h2>לקריאה נוספת</h2>
        <p>{teaching.scope}</p>
        <a href={teaching.url}>
          {teaching.issuer} · {teaching.title}
        </a>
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

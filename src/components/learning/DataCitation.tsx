import { findIndicatorSource } from "@/lib/learning/indicator-source";
export function DataCitation({ slug }: { slug: string }) {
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

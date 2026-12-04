import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { gradeOneEnglish } from "@/components/learning/WorksheetFinder";
import {
  worksheetEntries,
  matchWorksheet,
} from "@/lib/learning/worksheet-filters";
import { SITE, publicMetadata } from "@/lib/public-site";

const title = "דפי עבודה באנגלית לכיתה א׳",
  description =
    "עשרה דפי קריאה באנגלית לכיתה א׳. מתחילים בהקשבה לטקסט קצר, מצביעים על רמז, ומתקדמים לתשובה עצמאית. בכל דף ארבע משימות ופתרונות להורה או למורה.";
export const metadata = publicMetadata(
  gradeOneEnglish,
  title + " | KitaAlef",
  description,
);
export default function Page() {
  const rows = worksheetEntries()
    .filter(
      (w) =>
        w.slug.startsWith("en-") &&
        matchWorksheet(w, { band: "א", subject: "אנגלית" }) &&
        w.levels.length === 4,
    )
    .slice(0, 10);
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/worksheets">דפי עבודה</Link>{" "}
          / אנגלית לכיתה א׳
        </nav>
        <header className="hub-banner">
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        <h2>איך מתחילים?</h2>
        <p>
          בחרו מצב שהילד מכיר, כמו חיפוש תיק או בחירת חטיף. קראו את הקטע באנגלית
          בקול והזמינו את הילד להצביע על המילה ששמע. אפשר לענות בעברית. כשנוח
          לקרוא, החליפו תפקידים ותנו לילד לבחור שאלה למבוגר.
        </p>
        <p>
          לתרגול קצר בחרו משימה אחת. ברמת בסיס מזהים פרט, בביניים מחברים בין
          רמזים וביישום מנסים להשתמש במה שקראנו. שאלת ההעמקה מזמינה להסביר בחירה
          או לבדוק מה עוד אפשר לדעת.
        </p>
        <div className="resource-grid">
          {rows.map((w) => (
            <Link key={w.slug} href={"/worksheets/" + w.slug}>
              <strong>{w.title}</strong>
              <p dir="auto">{w.method}</p>
            </Link>
          ))}
        </div>
        <Link
          href={
            "/worksheets?" +
            new URLSearchParams({ band: "א", subject: "אנגלית" })
          }
        >
          לכל דפי האנגלית המתאימים לכיתה א׳ ←
        </Link>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: title,
              url: SITE + gradeOneEnglish,
              inLanguage: "he",
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: rows.length,
                itemListElement: rows.map((w, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: w.title,
                  url: SITE + "/worksheets/" + w.slug,
                })),
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      </article>
    </SiteFrame>
  );
}

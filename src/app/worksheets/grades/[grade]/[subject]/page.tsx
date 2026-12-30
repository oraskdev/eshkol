import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { gradePath } from "@/lib/learning/grade-pages";
import { gradeSubjectPages, gradeSubjectSheets } from "@/lib/learning/grade-subjects";
import { SITE, publicMetadata } from "@/lib/public-site";

// Hebrew landing pages for "דפי עבודה בחשבון לכיתה ב׳" style searches.
export const generateStaticParams = () =>
  gradeSubjectPages().map((p) => ({ grade: p.grade.slug, subject: p.subject.slug }));
export const dynamicParams = false;

type Props = { params: Promise<{ grade: string; subject: string }> };

async function load(params: Props["params"]) {
  const { grade, subject } = await params;
  const page = gradeSubjectPages().find((p) => p.grade.slug === grade && p.subject.slug === subject);
  if (!page) notFound();
  const sheets = gradeSubjectSheets(page.grade.band, page.subject.label);
  const heading = `דפי עבודה ${page.subject.phrase(page.grade.band)} ${page.grade.name}`;
  return { ...page, sheets, heading };
}

export async function generateMetadata({ params }: Props) {
  const { path, sheets, heading } = await load(params);
  return publicMetadata(
    path,
    `${heading} להדפסה – חינם, עם פתרונות | KitaAlef`,
    path === "/worksheets/grades/3/geometry"
      ? `${sheets.length} דפי גאומטריה לכיתה ג׳ להדפסה עם פתרונות. מחשבים היקף, משלימים צלע חסרה, משווים שטחים על רשת משבצות ומזהים זוויות ישרות.`
      : path === "/worksheets/grades/9/holidays"
      ? `${sheets.length} דפי עבודה לכיתה ט׳ עם פתרונות. משווים בין ראשי השנים במשנה, מתחקים אחר שליחי החודשים ומשחזרים את מסלול המשואות לקראת החגים.`
      : path === "/worksheets/grades/1/science"
      ? `${sheets.length} ${heading} להדפסה. חוקרים שורשים, ממיינים עלים ומשווים עצים בעונות השנה. ארבע רמות בכל דף, עם תצוגה מקדימה ופתרונות להורים ולמורים.`
      : `${sheets.length} ${heading} להדפסה. כל דף בארבע רמות קושי, מבסיסי ועד העמקה, עם פתרונות מלאים להורה ולמורה. חינם, מוכן ל-PDF.`,
  );
}

export default async function Page({ params }: Props) {
  const { grade, subject, path, sheets, heading } = await load(params);
  const siblings = gradeSubjectPages().filter((p) => p.grade.slug === grade.slug && p.subject.slug !== subject.slug);
  const sameSubject = gradeSubjectPages().filter((p) => p.subject.slug === subject.slug && p.grade.slug !== grade.slug);
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/worksheets">דפי עבודה</Link> /{" "}
          <Link href={gradePath(grade)}>{grade.name.replace(/^ל/, "")}</Link> / {subject.label}
        </nav>
        <header className="hub-banner">
          <h1>{heading} להדפסה</h1>
          <p>
            {sheets.length} דפים חינמיים. בכל דף ארבע רמות: בסיסי, ביניים, יישום והעמקה, כך שאפשר להתחיל מהקל
            ולהתקדם, או לתת לכל ילד את הרמה המתאימה לו. לכל דף יש פתרונות מלאים, תצוגה מקדימה והורדה כ-PDF.
          </p>
        </header>
        {path === "/worksheets/grades/3/geometry" && (
          <section aria-labelledby="boundary-or-area">
            <h2 id="boundary-or-area">מה סופרים על השפה ומה סופרים בפנים?</h2>
            <p>
              ציירו על דף משבצות מלבן של שתי שורות ושלוש עמודות. צבעו את שש המשבצות שבתוכו.
              עכשיו עברו בעיפרון על הקו המקיף אותו. ספרתם עשרה קטעים? בשיעור על{" "}
              <Link href="/learn/perimeter-around-the-edge">היקף ושטח</Link> תמצאו דרך לבדוק.
            </p>
            <p>
              בחרו בדף המסגרת לתרגול צלע חסרה או בדף האריחים לחקירה בעזרת ציור.
              בדף הגינות נסו למצוא שני מלבנים שונים שאפשר להקיף באותו חוט.
              בדקו בעזרת פינה של דף נייר אם בכל פינה של המלבן יש זווית ישרה.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/3/math" && (
          <p>
            לתרגול חיבור וחיסור דרך מדידה, עברו ל<Link href="/worksheets/grades/3/geometry">דפי גאומטריה לכיתה ג׳</Link>.
            התחילו ב<Link href="/worksheets/perimeter-ribbon-g3">סרט סביב מסגרת</Link> או עקבו אחר{" "}
            <Link href="/worksheets/perimeter-trail-g3">מסלול הליכה סגור</Link>.
          </p>
        )}
        {path === "/worksheets/grades/1/science" && (
          <section aria-labelledby="plant-activities">
            <h2 id="plant-activities">מה אפשר לגלות על עץ אחד?</h2>
            <p>
              התחילו במפת העץ וציירו את הגזע והענפים. אחר כך פתחו את{" "}
              <Link href="/learn/tree-season-clues">יומן העצים המצויר</Link>{" "}
              ושאלו מה השתנה בין הקיץ לחורף. אם אין ציור של החורף, האם אפשר לדעת מה קרה לעלים?
            </p>
            <p>
              לתרגול בבית בחרו עץ שרואים מהחלון. ציירו אותו היום, כתבו תאריך וחזרו לאותו חלון בעונה אחרת.
              לסיום בדקו <Link href="/learn/plant-roots-hold-and-drink">מה עושים השורשים מתחת לאדמה</Link>.
              אפשר להקריא את ההוראות ולתת לילדים לענות בציור או בעל פה.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/9/holidays" && (
          <section aria-labelledby="festival-choices">
            <h2 id="festival-choices">מתי מתחילה השנה ואיך יודעים שהגיע החג?</h2>
            <p>
              התחילו ב<Link href="/learn/tu-bishvat-mishnah-new-year-trees">ארבעה ראשי שנים במשנה</Link> ובדקו
              למה צריך יותר מתאריך אחד. בשלושת הדפים על ט״ו בשבט תוכלו להבחין בין תאריך לאילן למנהג הנטיעות.
            </p>
            <p>
              המשיכו ל<Link href="/learn/festival-month-messengers">שליחים ומשואות</Link>. בחרו בדף המסלול
              לעבודה בזוגות, ביומן האיתות לבדיקת זמני תגובה או בלוח ניסן כדי לגלות מה קורה כששני כפרים
              מתחילים לספור בימים שונים. לסיום כתבו מסקנה אחת שהמשנה תומכת בה ושאלה שנותרה פתוחה.
            </p>
          </section>
        )}
        <div className="resource-grid">
          {sheets.slice(0, 60).map((w) => (
            <Link key={w.slug} href={"/worksheets/" + w.slug} lang={w.lang}>
              <strong>{w.title}</strong>
              <p>{w.intro}</p>
            </Link>
          ))}
        </div>
        {sheets.length > 60 && (
          <Link href={"/worksheets?" + new URLSearchParams({ band: grade.band, subject: subject.label })}>
            לכל {sheets.length} הדפים ←
          </Link>
        )}
        {siblings.length > 0 && (
          <>
            <h2>מקצועות נוספים {grade.name}</h2>
            <p className="grade-links">
              {siblings.map((p) => (
                <Link key={p.path} href={p.path}>
                  {p.subject.label}
                </Link>
              ))}
            </p>
          </>
        )}
        {sameSubject.length > 0 && (
          <>
            <h2>{subject.label} בכיתות אחרות</h2>
            <p className="grade-links">
              {sameSubject.map((p) => (
                <Link key={p.path} href={p.path}>
                  {p.grade.name.replace(/^ל/, "")}
                </Link>
              ))}
            </p>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                name: heading + " להדפסה",
                url: SITE + path,
                inLanguage: "he",
                isAccessibleForFree: true,
                mainEntity: {
                  "@type": "ItemList",
                  numberOfItems: Math.min(sheets.length, 60),
                  itemListElement: sheets.slice(0, 60).map((w, n) => ({
                    "@type": "ListItem",
                    position: n + 1,
                    name: w.title,
                    url: SITE + "/worksheets/" + w.slug,
                  })),
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "דפי עבודה", item: SITE + "/worksheets" },
                  { "@type": "ListItem", position: 2, name: grade.name.replace(/^ל/, ""), item: SITE + gradePath(grade) },
                  { "@type": "ListItem", position: 3, name: subject.label, item: SITE + path },
                ],
              },
            ]).replace(/</g, "\\u003c"),
          }}
        />
      </article>
    </SiteFrame>
  );
}

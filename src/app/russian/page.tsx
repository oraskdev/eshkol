import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { MoreItems } from "@/components/learning/MoreItems";
import { publicMetadata, SITE } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { bandLabel } from "@/lib/i18n/grades";
import { arrowOf, contentAttrs, localePath } from "@/lib/i18n/config";
import { groupRussianLessons, russianMaterials } from "@/lib/learning/russian";

// A guide for new immigrants (olim) and Russian-speaking students: the Israeli school system in
// brief, the help immigrant students get, and every lesson and worksheet written in Russian.
// Fully translated (TRANSLATED_PATHS); /ru/russian is the version for its main readers.
const PATH = "/russian";
export const generateMetadata = () =>
  localizedMetadata(PATH, (t) =>
    publicMetadata(
      PATH,
      t("עולים חדשים ודוברי רוסית | KitaAlef"),
      t("מערכת החינוך בישראל בקצרה, ליווי לעולים חדשים ושיעורים ודפי עבודה ברוסית."),
    ),
  );

const STAGES = [
  ["גן ילדים · גילאי 3–6", "החינוך בגן הוא חובה וחינם מגיל 3. השנה האחרונה לפני כיתה א׳ נקראת ״גן חובה״ ומכינה לקריאה, לחשבון ולחיים בכיתה."],
  ["בית ספר יסודי · כיתות א׳–ו׳", "בישראל הכיתות נקראות באותיות: א׳ היא כיתה 1 ו־י״ב היא כיתה 12. ביסודי לומדים קריאה וכתיבה בעברית, חשבון, אנגלית (בדרך כלל מכיתה ג׳), מדעים ומקצועות נוספים."],
  ["חטיבת ביניים ותיכון · כיתות ז׳–י״ב", "חטיבת הביניים היא כיתות ז׳–ט׳, והתיכון הוא כיתות י׳–י״ב. בתיכון בוחרים מגמה ורמת לימוד, ורוב התלמידים ניגשים לבחינות הבגרות."],
] as const;

export default async function RussianHub() {
  const t = await getT();
  const arrow = arrowOf(t.locale);
  const { lessons, sheets } = russianMaterials();
  const { preschool, school } = groupRussianLessons(lessons);
  // Russian titles and intros read left to right, whatever the page language.
  const ru = contentAttrs("ru");
  type Item = { slug: string; band: string; title: string; intro: string };
  const grid = (items: readonly Item[], base: string) => (
    <div className="resource-grid">
      {items.map((r) => (
        <Link key={r.slug} href={base + r.slug} prefetch={false} {...ru}>
          <small>{bandLabel(r.band, "ru")}</small>
          <strong>{r.title}</strong>
          <p>{r.intro}</p>
        </Link>
      ))}
    </div>
  );
  // A short list is shown whole. A long one opens by age, so a parent finds the right shelf at once.
  const cards = (items: readonly Item[], base: string) => items.length <= 12 ? grid(items, base) :
    <div className="shelves">{[...new Set(items.map((r) => r.band))]
      .sort((a, b) => bandLabel(a, "ru").localeCompare(bandLabel(b, "ru"), "ru", { numeric: true }))
      .map((band) => {
        const own = items.filter((r) => r.band === band);
        return <MoreItems key={band} count={own.length} title={bandLabel(band, t.locale)}>{grid(own, base)}</MoreItems>;
      })}</div>;
  return (
    <SiteFrame>
      <article className="library russian-hub">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: t("לעולים חדשים ולתלמידים דוברי רוסית"),
              inLanguage: t.locale,
              url: SITE + localePath(t.locale, PATH),
              hasPart: [
                ...lessons.map((r) => ({ "@type": "LearningResource", name: r.title, inLanguage: "ru", url: SITE + "/learn/" + r.slug })),
                ...sheets.map((w) => ({ "@type": "LearningResource", name: w.title, inLanguage: "ru", url: SITE + "/worksheets/" + w.slug })),
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
        <nav aria-label={t("נתיב ניווט")}>
          <Link href="/">{t("בית")}</Link>
        </nav>
        <h1>{t("לעולים חדשים ולתלמידים דוברי רוסית")}</h1>
        <p>{t("הגעתם לישראל או שאתם לומדים בבית ספר ישראלי ומדברים רוסית בבית? כאן מוסבר בקצרה איך בנויה מערכת החינוך, איזו עזרה מגיעה לתלמידים עולים ואיפה אפשר למצוא חומרי לימוד ברוסית.")}</p>

        {preschool.length > 0 && (
          <nav className="grade-links" aria-label={t("חומרי לימוד ברוסית")}>
            <a href="#preschool">{t("פעילויות לגיל הגן ברוסית")}</a>
            {school.length > 0 && <a href="#school-lessons">{t("שיעורים ברוסית")}</a>}
            {sheets.length > 0 && <a href="#russian-sheets">{t("דפי עבודה ברוסית")}</a>}
          </nav>
        )}
        <section aria-labelledby="school-system">
          <h2 id="school-system">{t("איך בנויה מערכת החינוך")}</h2>
          {STAGES.map(([title, text]) => (
            <section key={title}>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
            </section>
          ))}
        </section>

        <section aria-labelledby="bagrut">
          <h2 id="bagrut">{t("בגרות")}</h2>
          <p>{t("תעודת הבגרות מורכבת מבחינות ומעבודות בכמה מקצועות, רובן בכיתות י׳–י״ב. כל מקצוע נלמד ברמה של מספר יחידות לימוד, ובמקצועות הליבה בדרך כלל 3 עד 5 יחידות. אוניברסיטאות ומכללות רבות דורשות תעודת בגרות, ולעתים גם בחינה פסיכומטרית.")}</p>
        </section>

        <section aria-labelledby="olim-help">
          <h2 id="olim-help">{t("עזרה לתלמידים עולים")}</h2>
          <p>{t("בשנים הראשונות תלמידים עולים זכאים לשעות לימוד נוספות בעברית (אולפן בבית הספר) ולליווי של צוות בית הספר. כדאי לפנות ליועצת או למחנך כדי לברר אילו שעות ועזרה מגיעות לילד.")}</p>
          <p>{t("בבחינות הבגרות עולים חדשים יכולים לקבל התאמות, כמו זמן נוסף או שימוש במילון. ההתאמות תלויות בשנת העלייה ובמקצוע, ולכן כדאי לברר אותן מוקדם עם בית הספר.")}</p>
          <p>{t("מבוגרים עולים לומדים עברית באולפן. פרטים על הזכאות אפשר לקבל במשרד העלייה והקליטה.")}</p>
          <p>{t("מלמדים בעצמכם? אפשר לפרסם שיעורים פרטיים בחינם, גם ברוסית.")} <Link href="/tutors">{t("מורים פרטיים")} {arrow}</Link></p>
        </section>

        <section aria-labelledby="russian-materials">
          <h2 id="russian-materials">{t("חומרי לימוד ברוסית")}</h2>
          {lessons.length + sheets.length === 0 ? (
            <>
              <p>{t("שיעורים ודפי עבודה ברוסית נכתבים בימים אלה ויופיעו כאן בקרוב. בינתיים אפשר לעיין בספריית הלמידה, בדפי העבודה ובמשחקים.")}</p>
              <p className="grade-links">
                <Link href="/learn">{t("ספריית הלמידה")} {arrow}</Link>{" "}
                <Link href="/worksheets">{t("דפי עבודה")} {arrow}</Link>{" "}
                <Link href="/games">{t("משחקים")} {arrow}</Link>
              </p>
            </>
          ) : (
            <>
              {[
                { id: "preschool", label: t("פעילויות לגיל הגן ברוסית"), items: preschool },
                { id: "school-lessons", label: t("שיעורים ברוסית"), items: school },
              ].map(({ id, label, items }) => items.length > 0 && (
                <section key={id} aria-labelledby={id}>
                  <h3 id={id} tabIndex={-1}>{label}</h3>
                  {cards(items, "/learn/")}
                </section>
              ))}
              {sheets.length > 0 && (
                <>
                  <h3 id="russian-sheets" tabIndex={-1}>{t("דפי עבודה ברוסית")}</h3>
                  {cards(sheets, "/worksheets/")}
                </>
              )}
            </>
          )}
        </section>
        <p>
          <small>{t("המידע כללי ואינו מחליף פנייה לבית הספר, לרשות המקומית או למשרד החינוך.")}</small>
        </p>
      </article>
    </SiteFrame>
  );
}

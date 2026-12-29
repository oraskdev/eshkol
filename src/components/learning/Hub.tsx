import { isolateMath } from "@/lib/learning/math-direction";
import { FamilyLinks } from "@/components/learning/FamilyLinks";
import { studioItems } from "@/lib/learning/studio";
import { LibrarySearch } from "./LibrarySearch";
import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { centers, hubSearchCopy, type Center } from "@/lib/learning/catalog";
import { isCatalogSearch } from "@/lib/seo/catalog-filters";
import { pageNumber } from "@/lib/learning/result-pages";
import { breadcrumbLd, publicMetadata } from "@/lib/public-site";
import { Catalog } from "./Catalog";
import { getT } from "@/lib/i18n/server";
import { DiscoveryLinks } from "@/components/seo/DiscoveryLinks";
/** Pass the page's translator to localize the title and description; Hebrew without one. */
export function hubMeta(center: Center, t: ((he: string) => string) & { locale?: string } = (he) => he) {
  const [title, desc] = hubSearchCopy(center, t);
  return publicMetadata("/" + center, title, desc);
}
export async function Hub({
  center,
  filters,
}: {
  center: Center;
  filters: Record<string, string>;
}) {
  const t = await getT();
  const [title, desc] = centers[center].map((s) => t(s));
  const path = "/" + center;
  const breadcrumbs = t.locale === "he" && !isCatalogSearch(path, filters) && pageNumber(filters.page) === 1
    ? breadcrumbLd([[t("בית"), "/"], [title, path]]) : null;
  const val = (s: unknown) => (typeof s === "string" ? s.slice(0, 100) : "");
  return (
    <SiteFrame>
      <section className={"library hub-" + center}>
        {breadcrumbs && <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbs).replaceAll("<", "\\u003c"),
        }} />}
        <nav aria-label={t("נתיב ניווט")}>
          <Link href="/">{t("בית")}</Link> / {title}
        </nav>
        {center !== "worksheets" && <header className="hub-banner">
          <h1>{title}</h1>
          <p>{desc}</p>
        </header>}
        {t.locale !== "he" && (
          <p className="hebrew-note">
            {t("רוב החומרים כתובים בעברית.")}{" "}
            {t.locale === "ru" && <Link href="/russian#russian-materials">{t("לחומרים בשפה שלכם")}</Link>}
          </p>
        )}
        {t.locale === "he" && center === "games" &&
          <Link href="/parents/kita-alef">{t("משחקים לכיתה א׳")}</Link>}
        {t.locale === "he" && (center === "parents" || center === "kindergarten") &&
          <FamilyLinks preschoolOnly={center === "kindergarten"} />}
        {["kindergarten", "teachers", "students", "parents"].includes(
          center,
        ) && (
          <nav className="hub-shortcuts" aria-label={t("קיצורי דרך")}>
            {(
              {
                kindergarten: [
                  ["/coloring", "דפי צביעה לגן"],
                  ["/worksheets/garden-feeling-sequence", "קלפים למפגש"],
                  ["/learn/garden-week", "תכנון שבוע בגן"],
                  ["/magazine/category/kindergarten", "מדריכי הגן"],
                ],
                teachers: [
                  ["/tutors", "פרסום שיעורים פרטיים בחינם"],
                  ["/tools/quiz-points", "בניית ניקוד למבחן"],
                  ["/magazine/exit-slip", "בניית פתק יציאה לשיעור"],
                  ["/dashboard#group-practice", "בוחן לקבוצה ובדיקה אוטומטית"],
                  ["/learn/triangle-area", "מחולל תרגול וגרסאות"],
                  ["/worksheets", "משימות להדפסה"],
                  ["/dashboard#community", "הצעת פעילות לקהילה"],
                ],
                students: [
                  ["/tools/credits-mean", "ממוצע לפי נ״ז"],
                  ["/tools/required-final", "ציון יעד"],
                  ["/calendars#universities", "לוח אקדמי"],
                  ["/dashboard#plan-heading", "תוכנית לימוד וטיימר"],
                  ["/tutors", "פרסום שיעורים פרטיים בחינם"],
                ],
                parents: [
                  ["/dashboard#plan-heading", "תוכנית הלמידה המשפחתית"],
                  ["/calendars", "תכנון חופשות"],
                  ["/tutors", "מורים פרטיים"],
                  ["/magazine/category/parents", "רעיונות למשפחה"],
                ],
              } as Record<string, string[][]>
            )[center].map(([url, label]) => (
              <Link key={url} href={url}>
                {t(label)}
              </Link>
            ))}
          </nav>
        )}
        {(center === "teachers" || center === "kindergarten") && (
          <section>
            <h2>{t("סטודיו ליצירת ערכות")}</h2>
            <div className="resource-grid">
              {studioItems.map((s) => (
                <Link key={s.slug} href={"/studio/" + s.slug}>
                  <strong>{isolateMath(s.title)}</strong>
                  <p>{isolateMath(s.intro)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {center === "students" && (
          <section>
            <h2>{t("בדיקת התאמה למלגת חונכות")}</h2>
            <p>
              {t(
                "לפני הרשמה השוו בין שעות החונכות, הנסיעות והמערכת שלכם. רשמו מי איש הקשר, מה נדרש לדווח ובאילו תאריכים מתחייבים לפעילות. סכום המלגה ותנאי הזכאות נקבעים על ידי המפעיל לשנה ולמסלול הנבחרים.",
              )}
            </p>
            <p>
              <a href="https://www.perach.org.il/על-המלגה">
                {t("תנאי מלגת פר״ח באתר התוכנית")}
              </a>{" "}
              ·{" "}
              <a href="https://www.perach.org.il/איתור-מסגרת-למלגה">
                {t("איתור מסגרת חונכות לפי אזור")}
              </a>
            </p>
          </section>
        )}
        {center === "bagrut" && (
          <p>
            <a href="https://meyda.education.gov.il/sheeloney_bagrut/">
              {t("למאגר שאלוני הבגרות של משרד החינוך")}
            </a>{" "}
            · <Link href="/magazine/category/exams">{t("שיטות פתרון")}</Link>
          </p>
        )}
        {center === "psychometric" && (
          <p>
            <a href="https://www.nite.org.il/psychometric-entrance-test/preparation/">
              {t("הכנה רשמית של המרכז הארצי לבחינות ולהערכה")}
            </a>{" "}
            · <Link href="/magazine/analogy-direction">{t("תרגול אנלוגיות")}</Link>
          </p>
        )}
        {center === "learn" ? (
          <LibrarySearch filters={filters} />
        ) : (
          <Catalog
            page={val(filters.page)}
            level={val(filters.level)}
            institution={val(filters.institution)}
            on={Array.isArray(filters.on) ? "invalid" : val(filters.on)}
            through={Array.isArray(filters.through) ? "invalid" : val(filters.through)}
            center={center}
            q={val(filters.q)}
            band={val(filters.band)}
            subject={val(filters.subject)}
          />
        )}
        {t.locale === "he" && <DiscoveryLinks />}
      </section>
    </SiteFrame>
  );
}

import { MarketFeature } from "./stock-market-for-kids/MarketFeature";
import { FamilyLinks } from "@/components/learning/FamilyLinks";
import { reviewedGuide } from "@/lib/editorial/guide-review";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { LegacyContact } from "@/components/marketing/LegacyContact";
import { findGuide } from "@/lib/activity-guides";
import { publicMetadata, SITE, OPERATOR, SALES, BRAND_ALTERNATES } from "@/lib/public-site";
import { ContinueReading } from "@/components/learning/Continue";
import { JoinStrip } from "@/components/learning/JoinStrip";
import { PortalIcon } from "@/components/learning/PortalIcon";
import { grades } from "@/lib/learning/search";
import { allResources, resources } from "@/lib/learning/catalog";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { coloringPages } from "@/lib/learning/coloring";
import { publicGames } from "@/lib/learning/public-games";
import { getT } from "@/lib/i18n/server";
import { DiscoveryLinks } from "@/components/seo/DiscoveryLinks";
import { gradeLabel } from "@/lib/i18n/grades";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { arrowOf, NUMBER_LOCALE } from "@/lib/i18n/config";
const homeMetadata = (t: (s: string) => string) => publicMetadata(
  "/",
  t("KitaAlef (Kita Alef) – כל ישראל לומדת | ספריית למידה בעברית"),
  t("KitaAlef (Kita Alef, כיתה אלף): פעילויות, דפי עבודה, מדריכים, משחקים וכלי למידה בעברית מהגן ועד האקדמיה."),
  {
    url: SITE + "/icons/social-card.webp",
    width: 1200,
    height: 630,
    alt: t("KitaAlef · כל ישראל לומדת"),
  },
);
const destinations = [
  ["/kindergarten", "sprout", "לגן ולגננות", "משחק, צליל ותנועה", "kindergarten", "פעילויות קצרות לפי נושאים, דפי צביעה, שירים ומשחקי קשב שמתאימים למפגש בוקר ולפינות הגן."],
  ["/teachers", "presentation", "למורות ולמורים", "רעיונות לשיעור הבא", "teachers", "מערכי שיעור עם דוגמה פתורה וטעות נפוצה, דפי עבודה מדורגים ושאלת בדיקה לסוף השיעור."],
  ["/parents", "users-round", "להורים", "לומדים יחד בבית", "parents", "רעיונות לעשר דקות של למידה משותפת, דפים להדפסה ותשובות שעוזרות להסביר בלי לחץ."],
  ["/students", "graduation-cap", "לסטודנטים", "תרגול והכנה למבחן", "students", "סיכומים, תרגול מדורג והכנה לבגרות ולקורסים באקדמיה, עם הסבר לכל תשובה."],
] as const;
export const generateMetadata = () => localizedMetadata("/", homeMetadata);
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string }>;
}) {
  const t = await getT();
  const nf = new Intl.NumberFormat(NUMBER_LOCALE[t.locale]);
  // Article and lesson titles are Hebrew-only for now: other languages skip those rows.
  const hebrewContent = t.locale === "he";
  const arrow = arrowOf(t.locale);
  const old = findGuide((await searchParams).activity);
  if (old) redirect("/custom-apps?activity=" + old.slug + "#contact");
  const published = { status: "PUBLISHED" as const, publishedAt: { lte: new Date() } };
  const guideCount = await prisma.publication
    .count({ where: { channel: "magazine", ...published } })
    .catch(() => 0);
  const counts = {
    lessons: allResources().length,
    worksheets: allWorksheets().length,
    games: publicGames.length,
    coloring: coloringPages.length,
    guides: guideCount,
  };
  const offers = [
    { href: "/learn", image: "lessons", title: "ספריית שיעורים", count: counts.lessons, unit: "שיעורים בספרייה", text: "כל שיעור מסביר רעיון אחד: דוגמה פתורה, דרך עבודה בכיתה, טעות נפוצה ושאלת בדיקה עם הסבר. מהגן ועד האקדמיה." },
    { href: "/worksheets", image: "worksheets", title: "דפי עבודה להדפסה", count: counts.worksheets, unit: "דפים", text: "דפים מדורגים בארבע רמות, מבסיס ועד העמקה, עם דף תשובות ונימוק לכל שאלה. מדפיסים ומתחילים." },
    { href: "/games", image: "games", title: "משחקי למידה", count: counts.games, unit: "משחקים חינם", text: "עולמות משחק צבעוניים לחשבון, לאותיות, לקשב ולזיכרון, שמתאימים לגן ולבית הספר היסודי." },
    { href: "/coloring", image: "coloring", title: "דפי צביעה", count: counts.coloring, unit: "ציורים", text: "ציורים בקווי מתאר גדולים לפי נושאים, עם תצוגה מקדימה ופעילות קצרה שמלווה כל ציור." },
    { href: "/magazine", image: "magazine", title: "מגזין ומדריכים", count: counts.guides, unit: "מדריכים", text: "מדריכים מעשיים להורים, לגננות ולמורים: פעילות מוכנה, מספרים לתרגול, טעויות שכדאי להכיר ובדיקת הבנה." },
    { href: "/calendars", image: "calendar", title: "לוח שנה וחופשות", count: 0, unit: "", text: "חופשות, חגים ומועדי לימודים לכל השנה, כדי לתכנן מראש את הלמידה, המבחנים והחופש." },
    { href: "/bagrut", image: "exams", title: "בגרויות ומחשבונים", count: 0, unit: "", text: "הכנה לבחינות הבגרות, מחשבוני ציונים ותרגול ממוקד לקראת מבחנים בתיכון ובאקדמיה." },
    { href: "/custom-apps", image: "apps", title: "אפליקציות לכיתות ולגנים", count: 0, unit: "", text: "אפליקציה אישית לכיתה או לגן: חידון סוף שנה, לוח הודעות למשפחות, סיפור כיתתי ופעילויות גיבוש." },
  ];
  // Prebuilt "ws-" previews are served from the print cache without rendering.
  const sheets = allWorksheets();
  const samples = ["triangle-altitudes", "number-line-jumps", "nested-loop-trace", "route-map-units"]
    .map((slug) => sheets.find((w) => w.slug === slug))
    .filter((w) => w !== undefined);
  const coloringSample = coloringPages.filter((_, i) => i % 50 === 0).slice(0, 8);
  const [latest, stories] = await Promise.all(
    ["news", "magazine"].map((channel) =>
      prisma.publication.findMany({
        where: { channel, ...published },
        orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
        take: 3,
        select: { slug: true, title: true, intro: true, category: true },
      }),
    ),
  );
  const guides = stories.map((row) => reviewedGuide(row));
  return (
    <SiteFrame>
      <LegacyContact />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            url: SITE,
            name: "KitaAlef",
            // Google reads these as the site's name variants for brand searches.
            alternateName: [...BRAND_ALTERNATES, "KitaAlef.com"],
            inLanguage: t.locale,
            publisher: {
              "@type": "Organization",
              name: "KitaAlef",
              alternateName: BRAND_ALTERNATES,
              url: SITE,
              legalName: OPERATOR,
              email: SALES,
              logo: SITE + "/icons/icon-512.png",
            },
          }),
        }}
      />
      <div className="portal-home">
        <section className="paper-hero" aria-labelledby="home-title">
          <div className="paper-heading">
            <p className="paper-kicker"><span aria-hidden="true" />{t("ספריית הלמידה הישראלית")}</p>
            <h1 id="home-title">{t("כל ישראל")} <em>{t("לומדת.")}</em></h1>
          </div>
          <picture className="paper-art">
            <source media="(max-width: 700px)" srcSet="/learning-pop-up-small.webp" />
            <img src="/learning-pop-up-wide.webp" width="1120" height="693" alt="" fetchPriority="high" />
          </picture>
          <div className="paper-actions">
            <p>{t("מהגן ועד האקדמיה, מוצאים כאן מה ללמוד, איך לתרגל ובמה לשחק.")}</p>
            <form action="/learn" role="search" aria-label={t("חיפוש בספריית הלמידה")}>
              <PortalIcon name="search" />
              <input type="search" name="q" aria-label={t("חיפוש בספריית הלמידה")} placeholder={t("חיפוש נושא, מקצוע או פעילות")} />
              <button type="submit">{t("חיפוש")}</button>
            </form>
            <nav className="paper-shortcuts" aria-label={t("קיצורי דרך ללמידה")}>
              <Link href="/games"><PortalIcon name="gamepad-2" />{t("משחקים")}</Link>
              {hebrewContent && <Link href="/parents/kita-alef">{t("משחקים לכיתה א׳")}</Link>}
              <Link href="/coloring"><PortalIcon name="shapes" />{t("דפי צביעה לגן")}</Link>
              <Link href="/bagrut"><PortalIcon name="notebook-pen" />{t("בגרויות")}</Link>
              <Link href="/tutors"><PortalIcon name="users-round" />{t("מורים פרטיים")}</Link>
              {t.locale === "he" && Date.now() < Date.parse("2026-12-14T00:00:00+02:00") && (
                <Link href="/hanukkah"><PortalIcon name="calendar-days" />{t("חנוכה")}</Link>
              )}
              {t.locale === "ru" && (
                <Link href="/russian"><PortalIcon name="users-round" />{t("מדריך לעולים חדשים ולתלמידים דוברי רוסית")}</Link>
              )}
            </nav>
          </div>
        </section>
        <MarketFeature locale={t.locale} />
        <section className="home-stats" aria-label={t("מה יש בספרייה")}>
          {([
            [counts.lessons, "שיעורים מוסברים", "/learn"],
            [counts.worksheets, "דפי עבודה עם תשובות", "/worksheets"],
            [counts.guides, "מדריכים במגזין", "/magazine"],
            [counts.coloring, "דפי צביעה", "/coloring"],
            [counts.games, "משחקי למידה", "/games"],
          ] as const)
            .filter(([n]) => n > 0)
            .map(([n, label, href]) => (
              <Link key={href} href={href} prefetch={false}>
                <strong>{nf.format(n)}</strong>
                <span>{t(label)}</span>
              </Link>
            ))}
        </section>
        <ContinueReading />
        <JoinStrip kind="home" />
        <section className="home-block" aria-labelledby="offers-title">
          <div className="section-head">
            <h2 id="offers-title">{t("כל מה שמחכה לכם ב־KitaAlef")}</h2>
          </div>
          <div className="offer-grid">
            {offers.map((o) => (
              <Link key={o.href} href={o.href} className="offer-card">
                <img src={"/home/" + o.image + ".webp"} width="960" height="540" alt="" loading="lazy" decoding="async" />
                <div>
                  <h3>{t(o.title)}</h3>
                  {o.count > 0 && <small>{nf.format(o.count) + " " + t(o.unit)}</small>}
                  <p>{t(o.text)}</p>
                  <span className="offer-go">{t("לכניסה")} <PortalIcon name="arrow-left" /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block pathways" aria-labelledby="pathways-title">
          <div className="section-head"><h2 id="pathways-title">{t("מרכזי הלמידה")}</h2><Link href="/learn">{t("לספרייה")} <PortalIcon name="arrow-left" /></Link></div>
          <div className="pathway-grid">
            {destinations.map(([url, icon, title, detail, image, about]) => (
              <Link key={url} href={url} className={"pathway pathway-" + icon}>
                <img className="pathway-art" src={"/home/" + image + ".webp"} width="960" height="540" alt="" loading="lazy" decoding="async" />
                <span className="pathway-mark"><PortalIcon name={icon} /></span>
                <div><strong>{t(title)}</strong><small>{t(detail)}</small><p>{t(about)}</p></div>
                <PortalIcon name="chevron-left" />
              </Link>
            ))}
          </div>
        </section>
        {hebrewContent && <FamilyLinks />}
        <section className="home-block browse-band">
          <h2>{t("למידה לפי גיל ושכבה")}</h2>
          <div>
            <Link href="/kindergarten">{t("גן")}</Link>
            {grades.map(
              (g) => (
                <Link
                  key={g}
                  href={
                    "/learn?band=" +
                    encodeURIComponent(g)
                  }
                >
                  {gradeLabel(g, t.locale)}
                </Link>
              ),
            )}
            <Link href="/bagrut">{t("בגרויות")}</Link>
            <Link href="/students">{t("אקדמיה")}</Link>
          </div>
        </section>
        <section className="home-block">
          <h2>{t("בחירת מקצוע")}</h2>
          <div className="browse-links">
            {[
              ...new Set(
                resources
                  .filter((r) =>
                    [
                      "number-bonds",
                      "coding-loops",
                      "science-observation",
                      "english-colors",
                      "map-scale",
                      "story-viewpoint",
                    ].includes(r.slug),
                  )
                  .map((r) => r.subject),
              ),
            ].map((subject) => (
              <Link
                href={"/learn?subject=" + encodeURIComponent(subject)}
                key={subject}
              >
                {t(subject)} {arrow}
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block" aria-labelledby="peek-title">
          <div className="section-head">
            <h2 id="peek-title">{t("הצצה לדפים שמדפיסים מכאן")}</h2>
            <Link href="/worksheets">{t("לכל דפי העבודה") + " " + arrow}</Link>
          </div>
          {hebrewContent && (
            <nav className="browse-links" aria-label={t("דפי עבודה לפי כיתה ומקצוע")}>
              <Link prefetch={false} href="/worksheets/grades/1/math">{t("חשבון לכיתה א׳")}</Link>
              <Link prefetch={false} href="/worksheets/grades/1/hebrew">{t("עברית לכיתה א׳")}</Link>
              <Link prefetch={false} href="/worksheets/grades/2/english">{t("אנגלית לכיתה ב׳")}</Link>
              <Link prefetch={false} href="/worksheets/grades/3/math">{t("חשבון לכיתה ג׳")}</Link>
              <Link prefetch={false} href="/worksheets/grades/4/science">{t("מדעים לכיתה ד׳")}</Link>
            </nav>
          )}
          <div className="peek-grid">
            {samples.map((w) => (
              <Link key={w.slug} href={"/worksheets/" + w.slug} className="peek-page">
                <img src={"/api/learning/preview/ws-" + w.slug} width="420" height="594" alt={t("עמוד ראשון של דף העבודה:") + " " + w.title} loading="lazy" decoding="async" />
                <span lang="he">{w.title}</span>
              </Link>
            ))}
          </div>
          <div className="peek-coloring">
            {coloringSample.map((p) => (
              <Link key={p.slug} href={"/coloring/" + p.slug} prefetch={false}>
                <img src={"/coloring-thumbs/" + p.slug + ".webp"} width="200" height="200" alt={t("דף צביעה:") + " " + p.name} loading="lazy" decoding="async" />
              </Link>
            ))}
            <Link href="/coloring" className="peek-more">{t("לכל דפי הצביעה")} ({nf.format(counts.coloring)}) {arrow}</Link>
          </div>
        </section>
        {hebrewContent && (
        <section className="home-block">
            <div className="section-head">
              <h2>{t("פעילויות לבחירה")}</h2>
              <Link href="/learn">{t("לכל הנושאים") + " " + arrow}</Link>
            </div>
            <div className="home-articles">
              {["triangle-area", "name-sounds", "coding-loops"].map((slug) => {
                const r = resources.find((x) => x.slug === slug)!;
                return (
                  <Link key={slug} href={"/learn/" + slug}>
                    <small>
                      {t(r.subject)} · {r.band}
                    </small>
                    <h3>{r.title}</h3>
                    <p>{r.intro}</p>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
        <section className="home-block">
          <h2>{t("כלים שימושיים")}</h2>
          <div className="browse-links">
            <Link href="/calendars">{t("לוח חופשות ומועדי לימודים") + " " + arrow}</Link>
            <Link href="/calculators">{t("מחשבוני ציונים") + " " + arrow}</Link>
            <Link href="/games">{t("משחקי למידה") + " " + arrow}</Link>
          </div>
        </section>
        {hebrewContent && (
        <section className="home-block">
            <div className="section-head">
              <h2>{t("במגזין הלמידה")}</h2>
              <Link href="/magazine">{t("לכל המדריכים") + " " + arrow}</Link>
            </div>
            <div className="home-articles">
              {guides.map((s) => (
                <Link key={s.slug} href={"/magazine/" + s.slug}>
                  <h3>{s.title}</h3>
                  <p>{s.intro}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
        {hebrewContent && (
        <section className="home-block">
            <div className="section-head">
              <h2>{t("חדשות החינוך")}</h2>
              <Link href="/news">{t("למדור החדשות") + " " + arrow}</Link>
            </div>
            {latest.length ? (
              latest.map((n) => (
                <p key={n.slug}>
                  <Link href={"/news/" + n.slug}>{n.title}</Link>
                </p>
              ))
            ) : (
              <p>
                {t("ידיעות חדשות יופיעו כאן לאחר אימות המקורות.")}{" "}
                <Link href="/news/editorial">{t("איך נבדקת ידיעה?")}</Link>
              </p>
            )}
          </section>
        )}
        {hebrewContent && <DiscoveryLinks />}
      </div>
    </SiteFrame>
  );
}

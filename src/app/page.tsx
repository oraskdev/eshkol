import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { LegacyContact } from "@/components/marketing/LegacyContact";
import { findGuide } from "@/lib/activity-guides";
import { publicMetadata, SITE, OPERATOR, SALES } from "@/lib/public-site";
import { PortalIcon } from "@/components/learning/PortalIcon";
import { grades } from "@/lib/learning/search";
import { allResources, resources } from "@/lib/learning/catalog";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { coloringPages } from "@/lib/learning/coloring";
import { GAMES } from "@/lib/games/registry";
export const metadata = publicMetadata(
  "/",
  "KitaAlef – כל ישראל לומדת | ספריית למידה בעברית",
  "פעילויות, דפי עבודה, מדריכים וכלי למידה מהגן ועד האקדמיה.",
  {
    url: SITE + "/icons/social-card.webp",
    width: 1200,
    height: 630,
    alt: "KitaAlef · כל ישראל לומדת",
  },
);
const destinations = [
  ["/kindergarten", "sprout", "לגן ולגננות", "משחק, צליל ותנועה", "kindergarten", "פעילויות קצרות לפי נושאים, דפי צביעה, שירים ומשחקי קשב שמתאימים למפגש בוקר ולפינות הגן."],
  ["/teachers", "presentation", "למורות ולמורים", "רעיונות לשיעור הבא", "teachers", "מערכי שיעור עם דוגמה פתורה וטעות נפוצה, דפי עבודה מדורגים ושאלת בדיקה לסוף השיעור."],
  ["/parents", "users-round", "להורים", "לומדים יחד בבית", "parents", "רעיונות לעשר דקות של למידה משותפת, דפים להדפסה ותשובות שעוזרות להסביר בלי לחץ."],
  ["/students", "graduation-cap", "לסטודנטים", "תרגול והכנה למבחן", "students", "סיכומים, תרגול מדורג והכנה לבגרות ולקורסים באקדמיה, עם הסבר לכל תשובה."],
] as const;
const nf = new Intl.NumberFormat("he-IL");
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string }>;
}) {
  const old = findGuide((await searchParams).activity);
  if (old) redirect("/custom-apps?activity=" + old.slug + "#contact");
  const guideCount = await prisma.publication
    .count({ where: { channel: "magazine", status: "PUBLISHED" } })
    .catch(() => 0);
  const counts = {
    lessons: allResources().length,
    worksheets: allWorksheets().length,
    games: GAMES.filter((g) => g.playable).length,
    coloring: coloringPages.length,
    guides: guideCount,
  };
  const offers = [
    { href: "/learn", image: "lessons", title: "ספריית שיעורים", count: counts.lessons, unit: "שיעורים", text: "כל שיעור מסביר רעיון אחד: דוגמה פתורה, דרך עבודה בכיתה, טעות נפוצה ושאלת בדיקה עם הסבר. מהגן ועד האקדמיה." },
    { href: "/worksheets", image: "worksheets", title: "דפי עבודה להדפסה", count: counts.worksheets, unit: "דפים", text: "דפים מדורגים בארבע רמות, מבסיס ועד העמקה, עם דף תשובות ונימוק לכל שאלה. מדפיסים ומתחילים." },
    { href: "/games", image: "games", title: "משחקי למידה", count: counts.games, unit: "משחקים", text: "עולמות משחק צבעוניים לחשבון, לאותיות, לקשב ולזיכרון, שמתאימים לגן ולבית הספר היסודי." },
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
        where: { channel, status: "PUBLISHED" },
        orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
        take: 3,
        select: { slug: true, title: true, intro: true, category: true },
      }),
    ),
  );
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
            inLanguage: "he",
            publisher: {
              "@type": "Organization",
              name: "KitaAlef",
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
            <p className="paper-kicker"><span aria-hidden="true" />ספריית הלמידה הישראלית</p>
            <h1 id="home-title">כל ישראל <em>לומדת.</em></h1>
          </div>
          <picture className="paper-art">
            <source media="(max-width: 700px)" srcSet="/learning-pop-up-small.webp" />
            <img src="/learning-pop-up-wide.webp" width="1120" height="693" alt="" fetchPriority="high" />
          </picture>
          <div className="paper-actions">
            <p>מהגן ועד האקדמיה, מוצאים כאן מה ללמוד, איך לתרגל ובמה לשחק.</p>
            <form action="/learn" role="search" aria-label="חיפוש בספריית הלמידה">
              <PortalIcon name="search" />
              <input type="search" name="q" aria-label="חיפוש בספריית הלמידה" placeholder="חיפוש נושא, מקצוע או פעילות" />
              <button type="submit">חיפוש</button>
            </form>
            <nav className="paper-shortcuts" aria-label="קיצורי דרך ללמידה">
              <Link href="/games"><PortalIcon name="gamepad-2" />משחקים</Link>
              <Link href="/worksheets"><PortalIcon name="printer" />דפי עבודה</Link>
              <Link href="/bagrut"><PortalIcon name="notebook-pen" />בגרויות</Link>
            </nav>
          </div>
        </section>
        <section className="home-stats" aria-label="מה יש בספרייה">
          {[
            [counts.lessons, "שיעורים מוסברים"],
            [counts.worksheets, "דפי עבודה עם תשובות"],
            [counts.guides, "מדריכים במגזין"],
            [counts.coloring, "דפי צביעה"],
            [counts.games, "משחקי למידה"],
          ]
            .filter(([n]) => +n > 0)
            .map(([n, label]) => (
              <div key={label}>
                <strong>{nf.format(+n)}</strong>
                <span>{label}</span>
              </div>
            ))}
        </section>
        <section className="home-block" aria-labelledby="offers-title">
          <div className="section-head">
            <h2 id="offers-title">כל מה שמחכה לכם ב־KitaAlef</h2>
          </div>
          <div className="offer-grid">
            {offers.map((o) => (
              <Link key={o.href} href={o.href} className="offer-card">
                <img src={"/home/" + o.image + ".webp"} width="960" height="540" alt="" loading="lazy" decoding="async" />
                <div>
                  <h3>{o.title}</h3>
                  {o.count > 0 && <small>{nf.format(o.count) + " " + o.unit}</small>}
                  <p>{o.text}</p>
                  <span className="offer-go">לכניסה <PortalIcon name="arrow-left" /></span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block pathways" aria-labelledby="pathways-title">
          <div className="section-head"><h2 id="pathways-title">מרכזי הלמידה</h2><Link href="/learn">לספרייה <PortalIcon name="arrow-left" /></Link></div>
          <div className="pathway-grid">
            {destinations.map(([url, icon, title, detail, image, about]) => (
              <Link key={url} href={url} className={"pathway pathway-" + icon}>
                <img className="pathway-art" src={"/home/" + image + ".webp"} width="960" height="540" alt="" loading="lazy" decoding="async" />
                <span className="pathway-mark"><PortalIcon name={icon} /></span>
                <div><strong>{title}</strong><small>{detail}</small><p>{about}</p></div>
                <PortalIcon name="chevron-left" />
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block browse-band">
          <h2>למידה לפי גיל ושכבה</h2>
          <div>
            <Link href="/kindergarten">גן</Link>
            {grades.map(
              (g) => (
                <Link
                  key={g}
                  href={
                    "/learn?band=" +
                    encodeURIComponent(g)
                  }
                >
                  כיתה {g.length === 1 ? g + "׳" : g[0] + "״" + g[1]}
                </Link>
              ),
            )}
            <Link href="/bagrut">בגרויות</Link>
            <Link href="/students">אקדמיה</Link>
          </div>
        </section>
        <section className="home-block">
          <h2>בחירת מקצוע</h2>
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
                {subject} ←
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block" aria-labelledby="peek-title">
          <div className="section-head">
            <h2 id="peek-title">הצצה לדפים שמדפיסים מכאן</h2>
            <Link href="/worksheets">לכל דפי העבודה ←</Link>
          </div>
          <div className="peek-grid">
            {samples.map((w) => (
              <Link key={w.slug} href={"/worksheets/" + w.slug} className="peek-page">
                <img src={"/api/learning/preview/ws-" + w.slug} width="420" height="594" alt={"עמוד ראשון של דף העבודה: " + w.title} loading="lazy" decoding="async" />
                <span>{w.title}</span>
              </Link>
            ))}
          </div>
          <div className="peek-coloring">
            {coloringSample.map((p) => (
              <Link key={p.slug} href={"/coloring/" + p.slug} prefetch={false}>
                <img src={"/coloring-thumbs/" + p.slug + ".webp"} width="200" height="200" alt={"דף צביעה: " + p.name} loading="lazy" decoding="async" />
              </Link>
            ))}
            <Link href="/coloring" className="peek-more">לכל {nf.format(counts.coloring)} דפי הצביעה ←</Link>
          </div>
        </section>
        <section className="home-block">
          <div className="section-head">
            <h2>פעילויות לבחירה</h2>
            <Link href="/learn">לכל הנושאים ←</Link>
          </div>
          <div className="home-articles">
            {["triangle-area", "name-sounds", "coding-loops"].map((slug) => {
              const r = resources.find((x) => x.slug === slug)!;
              return (
                <Link key={slug} href={"/learn/" + slug}>
                  <small>
                    {r.subject} · {r.band}
                  </small>
                  <h3>{r.title}</h3>
                  <p>{r.intro}</p>
                </Link>
              );
            })}
          </div>
        </section>
        <section className="home-block">
          <h2>כלים שימושיים</h2>
          <div className="browse-links">
            <Link href="/calendars">לוח חופשות ומועדי לימודים ←</Link>
            <Link href="/calculators">מחשבוני ציונים ←</Link>
            <Link href="/games">משחקי למידה ←</Link>
          </div>
        </section>
        <section className="home-block">
          <div className="section-head">
            <h2>במגזין הלמידה</h2>
            <Link href="/magazine">לכל המדריכים ←</Link>
          </div>
          <div className="home-articles">
            {stories.map((s) => (
              <Link key={s.slug} href={"/magazine/" + s.slug}>
                <h3>{s.title}</h3>
                <p>{s.intro}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="home-block">
          <div className="section-head">
            <h2>חדשות החינוך</h2>
            <Link href="/news">למדור החדשות ←</Link>
          </div>
          {latest.length ? (
            latest.map((n) => (
              <p key={n.slug}>
                <Link href={"/news/" + n.slug}>{n.title}</Link>
              </p>
            ))
          ) : (
            <p>
              ידיעות חדשות יופיעו כאן לאחר אימות המקורות.{" "}
              <Link href="/news/editorial">איך נבדקת ידיעה?</Link>
            </p>
          )}
        </section>
      </div>
    </SiteFrame>
  );
}

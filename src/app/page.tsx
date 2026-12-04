import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { LegacyContact } from "@/components/marketing/LegacyContact";
import { findGuide } from "@/lib/activity-guides";
import { publicMetadata, SITE, OPERATOR, SALES } from "@/lib/public-site";
import { PortalIcon } from "@/components/learning/PortalIcon";
import { grades } from "@/lib/learning/search";
import { resources } from "@/lib/learning/catalog";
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
  ["/kindergarten", "sprout", "לגן ולגננות", "משחק, צליל ותנועה"],
  ["/teachers", "presentation", "למורות ולמורים", "רעיונות לשיעור הבא"],
  ["/parents", "users-round", "להורים", "לומדים יחד בבית"],
  ["/students", "graduation-cap", "לסטודנטים", "תרגול והכנה למבחן"],
] as const;
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string }>;
}) {
  const old = findGuide((await searchParams).activity);
  if (old) redirect("/custom-apps?activity=" + old.slug + "#contact");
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
            <img src="/learning-pop-up-wide.webp" width="1120" height="691" alt="" fetchPriority="high" />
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
        <section className="home-block pathways" aria-labelledby="pathways-title">
          <div className="section-head"><h2 id="pathways-title">מרכזי הלמידה</h2><Link href="/learn">לספרייה <PortalIcon name="arrow-left" /></Link></div>
          <div className="pathway-grid">
            {destinations.map(([url, icon, title, detail]) => (
              <Link key={url} href={url} className={"pathway pathway-" + icon}>
                <span className="pathway-mark"><PortalIcon name={icon} /></span>
                <div><strong>{title}</strong><small>{detail}</small></div>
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

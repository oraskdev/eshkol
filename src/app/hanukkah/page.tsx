import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { worksheetEntries } from "@/lib/learning/worksheet-filters";
import { allResources } from "@/lib/learning/catalog";
import { coloringPages, coloringTitle } from "@/lib/learning/coloring";
import { HANUKKAH } from "@/lib/learning/grade-pages";
import { SITE, publicMetadata } from "@/lib/public-site";
import { prisma } from "@/lib/db";

export const revalidate = 3600;
const path = "/hanukkah";
const title = "חנוכה לילדים: דפי עבודה, דפי צביעה ופעילויות להדפסה";
const description =
  "דפי עבודה לחנוכה לגן ולבית הספר, דפי צביעה של חנוכייה וסביבון, חידות חשבון עם נרות וסופגניות, הבנת הנקרא וסיפור החג. הכול חינם ומוכן להדפסה.";

export function generateMetadata() {
  return publicMetadata(path, title + " | KitaAlef", description);
}

const about = (...s: (string | undefined)[]) => HANUKKAH.test(s.filter(Boolean).join(" "));

export default async function Page() {
  const coloring = coloringPages.filter(
    (p) => ["hanukkiah", "dreidel"].includes(p.slug) || about(p.name),
  );
  const sheets = worksheetEntries().filter((w) => about(w.title, w.intro));
  const lessons = allResources().filter((r) => about(r.title, r.intro));
  const articles = await prisma.publication
    .findMany({
      where: {
        channel: "magazine",
        status: "PUBLISHED",
        OR: ["חנוכ", "סביבון", "סופגני"].map((w) => ({ title: { contains: w } })),
      },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true, intro: true },
      take: 12,
    })
    .catch(() => []);
  const items = [
    ...coloring.map((p) => ({ name: coloringTitle(p), url: "/coloring/" + p.slug })),
    ...sheets.map((w) => ({ name: w.title, url: "/worksheets/" + w.slug })),
    ...lessons.map((r) => ({ name: r.title, url: "/learn/" + r.slug })),
    ...articles.map((a) => ({ name: a.title, url: "/magazine/" + a.slug })),
  ];
  const faq = [
    [
      "כמה נרות מדליקים בכל חנוכה?",
      "בערב הראשון נר אחד ובכל ערב מוסיפים נר, עד שמונה נרות בערב השמיני. בסך הכול 1+2+…+8 = 36 נרות, ועם השמש שמדליקים בכל ערב 44 נרות.",
    ],
    [
      "מה כתוב על הסביבון?",
      "על הסביבון בישראל כתובות האותיות נ, ג, ה, פ: ״נס גדול היה פה״. בחוץ לארץ כתוב ש במקום פ: ״נס גדול היה שם״.",
    ],
    [
      "איך מתאימים את הדפים לגיל?",
      "לכל דף עבודה ארבע רמות: בסיסי, ביניים, יישום והעמקה. בגן מתחילים בספירה ובצביעה, ובבית הספר עוברים לחידות חשבון, הבנת הנקרא וסיפור החג.",
    ],
  ];
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / חנוכה
        </nav>
        <header className="hub-banner">
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        <h2>דפי צביעה לחנוכה</h2>
        <div className="resource-grid">
          {coloring.map((p) => (
            <Link key={p.slug} href={"/coloring/" + p.slug}>
              <strong>{coloringTitle(p)}</strong>
            </Link>
          ))}
        </div>
        {sheets.length > 0 && (
          <>
            <h2>דפי עבודה לחנוכה</h2>
            <div className="resource-grid">
              {sheets.map((w) => (
                <Link key={w.slug} href={"/worksheets/" + w.slug}>
                  <strong>{w.title}</strong>
                  <p>
                    {w.band} · {w.intro}
                  </p>
                </Link>
              ))}
            </div>
          </>
        )}
        {lessons.length > 0 && (
          <>
            <h2>שיעורים והסברים</h2>
            <ul>
              {lessons.map((r) => (
                <li key={r.slug}>
                  <Link href={"/learn/" + r.slug}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {articles.length > 0 && (
          <>
            <h2>מהמגזין</h2>
            <ul>
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={"/magazine/" + a.slug}>{a.title}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <h2>שאלות נפוצות</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <p>
          <Link href="/worksheets/grades/kindergarten">דפי עבודה לגן</Link> ·{" "}
          <Link href="/worksheets/grades/1">דפי עבודה לכיתה א׳</Link> ·{" "}
          <Link href="/coloring">כל דפי הצביעה</Link>
        </p>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                name: title,
                description,
                url: SITE + path,
                inLanguage: "he",
                isAccessibleForFree: true,
                mainEntity: {
                  "@type": "ItemList",
                  numberOfItems: items.length,
                  itemListElement: items.map((x, n) => ({
                    "@type": "ListItem",
                    position: n + 1,
                    name: x.name,
                    url: SITE + x.url,
                  })),
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: faq.map(([q, a]) => ({
                  "@type": "Question",
                  name: q,
                  acceptedAnswer: { "@type": "Answer", text: a },
                })),
              },
            ]).replace(/</g, "\\u003c"),
          }}
        />
      </article>
    </SiteFrame>
  );
}

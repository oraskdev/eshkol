import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { worksheetEntries, matchWorksheet } from "@/lib/learning/worksheet-filters";
import { allResources } from "@/lib/learning/catalog";
import { matchesLearningBand } from "@/lib/learning/search";
import { SPACE_GRADES, GRADE_PAGES, findGradePage, gradePath } from "@/lib/learning/grade-pages";
import { SITE, publicMetadata } from "@/lib/public-site";
import { gradeSubjectPages } from "@/lib/learning/grade-subjects";

// Hebrew landing pages for "דפי עבודה לכיתה …" searches. Untranslated: /ar and /en get noindex from the layout.
export const generateStaticParams = () => GRADE_PAGES.map((g) => ({ grade: g.slug }));
export const dynamicParams = false;

type Props = { params: Promise<{ grade: string }> };

function collect(slug: string) {
  const g = findGradePage(slug);
  if (!g) notFound();
  const sheets = worksheetEntries().filter(
    (w) => !w.lang && matchWorksheet(w, { band: g.band }),
  );
  const bySubject = new Map<string, typeof sheets>();
  for (const w of sheets) {
    const key = w.subjects[0] || "כללי";
    bySubject.set(key, [...(bySubject.get(key) ?? []), w]);
  }
  const subjects = [...bySubject.entries()].sort((a, b) => b[1].length - a[1].length);
  const lessons = allResources().filter(
    (r) => !r.lang && matchesLearningBand(r.band, g.band),
  );
  const spacePath = SPACE_GRADES.some(grade => grade === g.slug) ? gradePath(g) + "/space-science" : null;
  return { g, sheets, subjects, lessons, spacePath };
}

export async function generateMetadata({ params }: Props) {
  const { g, sheets, spacePath } = collect((await params).grade);
  return publicMetadata(
    gradePath(g),
    `דפי עבודה ${g.name} להדפסה – חינם, עם פתרונות | KitaAlef`,
    spacePath
      ? `${sheets.length.toLocaleString("he-IL")} דפי עבודה ${g.name} להדפסה עם פתרונות. בחרו לפי מקצוע ורמת קושי. במדע וחלל תמצאו תרגול על מופעי הירח ועל אורך השנה בכוכבי הלכת.`
      : `${sheets.length.toLocaleString("he-IL")} דפי עבודה ${g.name} בחשבון, עברית, מדעים, אנגלית ועוד. כל דף בארבע רמות קושי, עם פתרונות להורה ולמורה, מוכן להדפסה ב-PDF וחינמי.`,
  );
}

export default async function Page({ params }: Props) {
  const { g, sheets, subjects, lessons, spacePath } = collect((await params).grade);
  const shown = subjects.flatMap(([, list]) => list.slice(0, 12));
  const i = GRADE_PAGES.findIndex((x) => x.slug === g.slug);
  const near = [GRADE_PAGES[i - 1], GRADE_PAGES[i + 1]].filter(Boolean);
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/worksheets">דפי עבודה</Link> / {g.name.replace(/^ל/, "")}
        </nav>
        <header className="hub-banner">
          <h1>דפי עבודה {g.name} להדפסה</h1>
          {spacePath ? (
            <p>
              {sheets.length.toLocaleString("he-IL")} דפי עבודה חינמיים {g.name} לפי מקצוע, עם פתרונות להדפסה.
              יש דפים שמתמקדים ברמה אחת ודפים שמתקדמים מבסיס להעמקה.{" "}
              <Link href={spacePath}>איך משווים בין אורכי השנים בכוכבי הלכת?</Link>
            </p>
          ) : (
            <p>
              {sheets.length.toLocaleString("he-IL")} דפי עבודה חינמיים {g.name}, מסודרים לפי מקצוע. בכל דף ארבע
              רמות: בסיסי, ביניים, יישום והעמקה, ופתרונות מלאים להורה או למורה. אפשר להדפיס, להוריד כ-PDF או לשתף
              עם הכיתה.
            </p>
          )}
        </header>
        {g.slug === "1" && <Link href="/parents/kita-alef">למשחקי אותיות, קריאה וחשבון לכיתה א׳</Link>}
        <nav className="grade-links" aria-label="דפי עבודה לפי מקצוע">
          {gradeSubjectPages()
            .filter((p) => p.grade.slug === g.slug)
            .map((p) => (
              <Link key={p.path} href={p.path}>
                {p.subject.label} {g.name}
              </Link>
            ))}
        </nav>
        <nav aria-label="מקצועות">
          {subjects.map(([subject, list]) => (
            <a key={subject} href={"#" + encodeURIComponent(subject)}>
              {subject} ({list.length})
            </a>
          )).reduce<React.ReactNode[]>((acc, el) => (acc.length ? [...acc, " · ", el] : [el]), [])}
        </nav>
        {subjects.map(([subject, list]) => (
          <section key={subject} id={encodeURIComponent(subject)}>
            <h2>
              {subject} {g.name}
            </h2>
            <div className="resource-grid">
              {list.slice(0, 12).map((w) => (
                <Link key={w.slug} href={"/worksheets/" + w.slug}>
                  <strong>{w.title}</strong>
                  <p>{w.intro}</p>
                </Link>
              ))}
            </div>
            {list.length > 12 && (
              <Link href={"/worksheets?" + new URLSearchParams({ band: g.band, subject })}>
                לכל {list.length} דפי ה{subject} {g.name} ←
              </Link>
            )}
          </section>
        ))}
        {lessons.length > 0 && (
          <section>
            <h2>מערכי שיעור והסברים {g.name}</h2>
            <ul>
              {lessons.slice(0, 24).map((r) => (
                <li key={r.slug}>
                  <Link href={"/learn/" + r.slug}>{r.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <h2>עוד כיתות</h2>
        <p>
          {near.map((x, k) => (
            <span key={x.slug}>
              {k > 0 && " · "}
              <Link href={gradePath(x)}>דפי עבודה {x.name}</Link>
            </span>
          ))}
          {" · "}
          <Link href="/hanukkah">דפי עבודה לחנוכה</Link>
          {" · "}
          <Link href="/coloring">דפי צביעה</Link>
        </p>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: `דפי עבודה ${g.name} להדפסה`,
              url: SITE + gradePath(g),
              inLanguage: "he",
              isAccessibleForFree: true,
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: shown.length,
                itemListElement: shown.map((w, n) => ({
                  "@type": "ListItem",
                  position: n + 1,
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

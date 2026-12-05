import { measurementRevisions } from "@/lib/learning/measurement-revisions";
import { explanations } from "@/lib/learning/explanations";
import { isolateMath } from "@/lib/learning/math-direction";
import { PrintPreview } from "@/components/learning/PrintPreview";
import { DataCitation } from "@/components/learning/DataCitation";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { instruments } from "@/lib/learning/tool-catalog";
import { actions, findResource } from "@/lib/learning/catalog";
import { publicMetadata, SITE } from "@/lib/public-site";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { prisma } from "@/lib/db";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const r = findResource((await params).slug);
  if (!r) notFound();
  return publicMetadata(
    "/learn/" + r.slug,
    r.title + " · " + r.subject + " | KitaAlef",
    r.intro,
  );
}
export default async function ResourcePage({ params }: Props) {
  const r = findResource((await params).slug);
  if (!r) notFound();
  const explanation=explanations[r.slug];
  const relatedCalculator = instruments.find(tool => tool.lesson?.[0] === r.slug);
  const relatedSheets = allWorksheets().filter((w) => w.topic === r.slug);
  const ratings = await prisma.learningItem.aggregate({
    where: { slug: r.slug, rating: { not: null } },
    _avg: { rating: true },
    _count: { rating: true },
  });
  const revised = measurementRevisions["/learn/" + r.slug];
  const schema = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: r.title,
    description: r.intro,
    inLanguage: r.lang ?? "he",
    educationalLevel: r.band,
    teaches: r.subject,
    ...(revised ? { dateModified: revised } : {}),
    ...(r.sourceGuide
      ? { isBasedOn: SITE + "/magazine/" + r.sourceGuide.slug }
      : {}),
    url: SITE + "/learn/" + r.slug,
  };
  return (
    <SiteFrame>
      <article className="library resource-page" lang={r.lang ?? "he"}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/learn">ספריית הלמידה</Link>
        </nav>
        <p>
          {r.band} · {r.subject}
        </p>
        <h1>{r.title}</h1>
        <p>{r.intro}</p>
        <PrintPreview item={r.slug} title={r.title} />
        {r.method && (
          <section>
            <h2>דרך עבודה</h2>
            {r.method.split("\n\n").map((step, index) => <p key={index}>{step}</p>)}
          </section>
        )}
        <section id="example" className="resource-preview">
          <h2>דוגמה מתוך הפעילות</h2>
          <p>{isolateMath(r.example)}</p>
        </section>
        <p>קובץ ה־PDF נועד להדפסה על דף A4 וכולל עמוד הנחיות.</p>
        <p>
          דירוג הקוראים ·{" "}
          {ratings._count.rating
            ? ratings._avg.rating?.toFixed(1) +
              " מתוך 5 (" +
              ratings._count.rating +
              ")"
            : "טרם התקבלו דירוגים"}
        </p>
        {r.pitfall && (
          <section>
            <h2>נקודה לבדיקה</h2>
            <p>{r.pitfall}</p>
          </section>
        )}
        {explanation && <section id="worked-explanation" className="resource-preview"><h2>{explanation.title}</h2><p>{explanation.problem}</p><ol>{explanation.steps.map(step=><li key={step}>{isolateMath(step)}</li>)}</ol><h3>בדיקה עצמית</h3><p>{isolateMath(explanation.check)}</p></section>}
        {relatedCalculator && <p><Link href={"/tools/"+relatedCalculator.slug}>{relatedCalculator.title} ←</Link></p>}
        {r.slug === "volume-displacement" && <p><Link href="/learn/floating-solid-with-sinker">איך מודדים חפץ שנשאר על פני המים?</Link></p>}
        {r.slug === "floating-solid-with-sinker" && <p><Link href="/learn/floating-boat-payload">לניסוי המשך: כמה מטען תישא סירת דגם?</Link></p>}
        <DataCitation slug={r.slug} />
        {r.slug === "memory-board-evidence" && (
          <p>
            <Link href="/games/garden-memory-pairs">
              לשחק בזוגות בלוח הזיכרון של הגן
            </Link>
          </p>
        )}
        {r.slug === "analogy-direction-test" && (
          <p>
            <a href="https://www.nite.org.il/news/notice-081026/">
              מידע רשמי ממאל״ו על מתכונת הבחינה החל מחורף 2026
            </a>
          </p>
        )}
        {r.sourceGuide && (
          <p>
            למדריך ההוראה הקשור ·{" "}
            <Link href={"/magazine/" + r.sourceGuide.slug}>
              {r.sourceGuide.title}
            </Link>
          </p>
        )}
        <ResourceActions
          slug={r.slug}
          title={r.title}
          available={actions.filter(
            (a) =>
              a !== "play" &&
              a !== "account" &&
              (a !== "calculate" || r.slug === "weighted-grade"),
          )}
        />
        {relatedSheets.length > 0 && (
          <section>
            <h2>תרגול על דף</h2>
            <ul>
              {relatedSheets.map((w) => (
                <li key={w.slug}>
                  <Link href={"/worksheets/" + w.slug}>{w.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p>
          <Link href={"/learn?subject=" + encodeURIComponent(r.subject)}>
            עוד פעילויות בתחום {r.subject} ←
          </Link>
        </p>
      </article>
    </SiteFrame>
  );
}

import {
  symbolDescription,
  worksheetTable,
} from "@/lib/learning/worksheet-tables";
import { DataCitation } from "@/components/learning/DataCitation";
import { trailIllustrations } from "@/lib/learning/path-illustrations";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import { SITE, publicMetadata } from "@/lib/public-site";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { prisma } from "@/lib/db";
type Props = { params: Promise<{ slug: string }> };
async function lookup(params: Props["params"]) {
  const { slug } = await params;
  const w = allWorksheets().find((w) => w.slug === slug);
  if (!w) notFound();
  return w;
}
export async function generateMetadata({ params }: Props) {
  const w = await lookup(params);
  return publicMetadata(
    "/worksheets/" + w.slug,
    w.title + " · דף עבודה | KitaAlef",
    w.intro,
  );
}
export default async function Page({ params }: Props) {
  const w = await lookup(params),
    key = "ws-" + w.slug;
  const table = worksheetTable(w.slug);
  const [instructions, ...code] = w.method.split("\n");
  const firstTrail = trailIllustrations[w.slug]?.[0];
  const ratings = await prisma.learningItem.aggregate({
    where: { slug: key, rating: { not: null } },
    _avg: { rating: true },
    _count: { rating: true },
  });
  return (
    <SiteFrame>
      <article className="library resource-page">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LearningResource",
              name: w.title,
              description: w.intro,
              url: SITE + "/worksheets/" + w.slug,
              educationalLevel: w.band,
              learningResourceType: "דף עבודה",
              inLanguage: "he",
              ...(w.subjects && { teaches: w.subjects }),
            }).replace(/</g, "\\u003c"),
          }}
        />
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/worksheets">דפי עבודה</Link>
        </nav>
        <p>
          {w.band} · {w.level} · PDF
        </p>
        <h1>{w.title}</h1>
        <p>{w.intro}</p>
        <div className="worksheet-preview-heading">
          <h2 id="worksheet-preview-title">תצוגה מקדימה של דף העבודה</h2>
          <p>אפשר לעיין בדוגמה בחינם וללא הרשמה. הקובץ המלא והפתרונות זמינים בהורדה.</p>
        </div>
        <section className="resource-preview worksheet-paper-preview" id="worksheet-preview" aria-labelledby="worksheet-preview-title">
          <div className="worksheet-paper-watermark" aria-hidden="true">
            <img src="/icons/print-mark.png" alt="" width="180" height="180" />
            <span dir="ltr">KitaAlef</span>
          </div>
          <header className="worksheet-paper-header">
            <div className="worksheet-paper-brand" dir="ltr">
              <img src="/icons/icon-192.png" width="34" height="34" alt="" />
              <strong>KitaAlef</strong>
            </div>
            <span>דף עבודה · תצוגה מקדימה</span>
          </header>
          <h3>{w.title}</h3>
          <p className="worksheet-paper-meta">{w.band} · {w.level}</p>
          <div className="worksheet-paper-fields"><span>שם: __________</span><span>תאריך: __________</span></div>
          <p>{instructions}</p>
          {code.length > 0 && (
            <pre dir="ltr" className="worksheet-program">
              <code>{code.join("\n")}</code>
            </pre>
          )}
          {table && (
            <div className="worksheet-table-scroll" role="region" aria-label="טבלת נתונים לתרגול" tabIndex={0}>
            <table className="worksheet-data-table">
              <caption>{table.caption}</caption>
              <thead>
                <tr>
                  {table.headers.map((header) => (
                    <th scope="col" key={header}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {cells.map((cell, i) => {
                      const description = symbolDescription(cell);
                      return (
                        <td key={i}>
                          {description ? (
                            <span role="img" aria-label={description}>
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
          {firstTrail && (
            <figure>
              <svg
                width="155"
                height="110"
                viewBox="0 0 105 80"
                role="img"
                aria-label="מסלול 1 לדוגמה. הנקודה הכהה מסמנת את תחילת המסלול"
              >
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  points={firstTrail.map((p) => p.join(",")).join(" ")}
                />
                <circle
                  fill="currentColor"
                  cx={firstTrail[0][0]}
                  cy={firstTrail[0][1]}
                  r="3.5"
                />
              </svg>
              <figcaption>מסלול 1 מתוך דף העבודה</figcaption>
            </figure>
          )}
          {w.stages && (
            <ol className="worksheet-stages">
              {w.stages.map((stage, i) => (
                <li key={stage.level} id={"stage-" + (i + 1)}>
                  <span>{stage.prompt}</span>
                  <span className="worksheet-answer-line" aria-hidden="true" />
                </li>
              ))}
            </ol>
          )}
          {!w.stages && (
            <blockquote
              style={code.length ? { whiteSpace: "pre-wrap" } : undefined}
            >
              {w.preview}
            </blockquote>
          )}
          {!w.stages && <div className="worksheet-answer-line" aria-hidden="true" />}
          <footer className="worksheet-paper-footer">
            <span dir="ltr">kitaalef.com</span>
            <span>כל ישראל לומדת</span>
          </footer>
        </section>
        <p>
          דפי A4 · {w.stages ? "ארבע משימות מדורגות" : "שלוש משימות"}{" "}
          ועמוד פתרונות עם נימוקים · יצירה מקורית של KitaAlef
        </p>
        <p>
          {ratings._count.rating
            ? ratings._avg.rating?.toFixed(1) +
              " מתוך 5 · " +
              ratings._count.rating +
              " דירוגים"
            : "טרם התקבלו דירוגים"}
        </p>
        <DataCitation slug={w.slug} topic={w.topic} />
        <ResourceActions
          slug={key}
          title={w.title}
          available={[
            "download",
            "print",
            "share",
            "save",
            "rate",
            "send",
            "report",
          ]}
        />
        {w.sourceGuide && (
          <p>
            הרחבה במגזין ·{" "}
            <Link href={"/magazine/" + w.sourceGuide.slug}>
              {w.sourceGuide.title}
            </Link>
          </p>
        )}
        <Link href={w.relatedPath ?? "/learn/" + w.topic}>
          להסבר ולתרגול בנושא ←
        </Link>
      </article>
    </SiteFrame>
  );
}

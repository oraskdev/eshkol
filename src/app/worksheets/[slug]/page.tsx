import { methodBlocks } from "@/lib/learning/method-blocks";
import { worksheetDescription } from "@/lib/seo-copy";
import { isolateMath } from "@/lib/learning/math-direction";
import { JoinStrip } from "@/components/learning/JoinStrip";
import { PrintPreview } from "@/components/learning/PrintPreview";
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
import { getT, translatorFor } from "@/lib/i18n/server";
import { bandLabel } from "@/lib/i18n/grades";
import { arrowOf, contentAttrs, localePath } from "@/lib/i18n/config";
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
    w.title + " · " + (w.lang ? translatorFor(w.lang)("דף עבודה") : "דף עבודה") + " | KitaAlef",
    w.lang ? w.intro : worksheetDescription(w.intro, w.band),
  );
}
export default async function Page({ params }: Props) {
  const w = await lookup(params),
    key = "ws-" + w.slug;
  const table = worksheetTable(w.slug);
  // Labels follow the sheet's own language (Arabic, Russian), else the reader's language.
  const t = w.lang ? translatorFor(w.lang) : await getT();
  const arrow = arrowOf(t.locale);
  const firstTrail = trailIllustrations[w.slug]?.[0];
  const ratings = await prisma.learningItem.aggregate({
    where: { slug: key, rating: { not: null } },
    _avg: { rating: true },
    _count: { rating: true },
  });
  return (
    <SiteFrame>
      <article className="library resource-page" {...contentAttrs(w.lang)}>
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
              learningResourceType: t("דף עבודה"),
              inLanguage: w.lang ?? "he",
              ...(w.subjects && { teaches: w.subjects }),
            }).replace(/</g, "\\u003c"),
          }}
        />
        <nav aria-label={t("נתיב ניווט")}>
          <Link href={localePath(w.lang ?? "he", "/")}>{t("בית")}</Link> / <Link href={localePath(w.lang ?? "he", "/worksheets")}>{t("דפי עבודה")}</Link>
        </nav>
        <p>
          {bandLabel(w.band, t.locale)} · {t(w.level)} · PDF
        </p>
        <h1>{isolateMath(w.title)}</h1>
        <p>{isolateMath(w.intro)}</p>
        <PrintPreview item={key} title={w.title} lang={w.lang} />
        <ResourceActions
          slug={key}
          title={w.title}
          lang={w.lang}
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
        <section className="resource-preview public-sample" id="worksheet-text-preview">
          <h2>{t("מתוך דף העבודה")}</h2>
          {methodBlocks(w.method).map((block, i) => block.kind === "code" ? (
            <pre key={i} dir="ltr" className="worksheet-program">
              <code>{block.text}</code>
            </pre>
          ) : block.ltr ? (
            <p key={i} dir="ltr">{block.text}</p>
          ) : (
            <p key={i}>{isolateMath(block.text)}</p>
          ))}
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
                  {isolateMath(stage.prompt)}
                </li>
              ))}
            </ol>
          )}
          {!w.stages && (
            <blockquote
              style={w.preview.includes("\n") ? { whiteSpace: "pre-wrap" } : undefined}
            >
              {isolateMath(w.preview)}
            </blockquote>
          )}
        </section>
        <p>
          {t("דפי A4")} · {t(w.stages ? "ארבע משימות מדורגות" : "שלוש משימות")}{" "}
          {t("ועמוד פתרונות עם נימוקים")} · {t("יצירה מקורית של KitaAlef")}
        </p>
        {ratings._count.rating > 0 && (
          <p>
            {ratings._avg.rating?.toFixed(1)} {t("מתוך 5")} · {ratings._count.rating} {t("דירוגים")}
          </p>
        )}
        <DataCitation slug={w.slug} topic={w.topic} />
        {w.sourceGuide && (
          <p>
            {t("הרחבה במגזין")} ·{" "}
            <Link href={"/magazine/" + w.sourceGuide.slug}>
              {w.sourceGuide.title}
            </Link>
          </p>
        )}
        <Link href={w.relatedPath ?? "/learn/" + w.topic}>
          {t("להסבר ולתרגול בנושא")} {arrow}
        </Link>
        <JoinStrip kind="sheet" />
      </article>
    </SiteFrame>
  );
}

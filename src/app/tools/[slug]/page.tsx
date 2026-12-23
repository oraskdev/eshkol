import { isolateMath } from "@/lib/learning/math-direction";
import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findTool } from "@/lib/learning/tool-catalog";
import { breadcrumbLd, publicMetadata, SITE } from "@/lib/public-site";
import { TOOL_TITLE_TAG } from "@/lib/seo-copy";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { getT } from "@/lib/i18n/server";
import { arrowOf } from "@/lib/i18n/config";
type Props = { params: Promise<{ slug: string }> };
async function lookup(params: Props["params"]) {
  const t = findTool("tool-" + (await params).slug);
  if (!t) notFound();
  return t;
}
export async function generateMetadata({ params }: Props) {
  const t = await lookup(params);
  const tagged = t.title + TOOL_TITLE_TAG;
  return publicMetadata(
    "/tools/" + t.slug,
    tagged.length <= 65 ? tagged : t.title + " | KitaAlef",
    // The question alone is often under 70 characters; the rule tells searchers what the tool does.
    t.description + " " + t.rule,
  );
}
export default async function Page({ params }: Props) {
  const t = await lookup(params);
  const tr = await getT();
  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
        {
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: t.title,
          description: t.description,
          url: SITE + "/tools/" + t.slug,
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          inLanguage: "he",
          isAccessibleForFree: true,
          publisher: { "@type": "Organization", name: "KitaAlef", url: SITE },
        },
        breadcrumbLd([["בית", "/"], ["כלים", "/tools"], [t.title, "/tools/" + t.slug]]),
      ]) }} />
      <article className="library resource-page">
        <nav>
          <Link href="/">{tr("בית")}</Link> / <Link href="/tools">{tr("כלים")}</Link>
        </nav>
        <p>{t.group}</p>
        <h1>{isolateMath(t.title)}</h1>
        <p>{isolateMath(t.description)}</p>
        <section className="resource-preview public-sample" aria-label={tr("תצוגה מקדימה")}>
          <h2>{tr("איך מחשבים?")}</h2>
          <p>{isolateMath(t.rule)}</p>
          <h3>{tr("דוגמה פתורה")}</h3>
          <dl>
            {t.fields.map(([label, example]) => (
              <div key={label}>
                <dt>{isolateMath(label)}</dt>
                <dd>
                  <bdi>{example}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <p>
            <strong>{tr("תוצאה")} · </strong>
            <bdi>{isolateMath(String(t.calculate(t.fields.map((f) => Number(f[1])))))}</bdi>
          </p>
        </section>
        <ResourceActions
          slug={"tool-" + t.slug}
          title={t.title}
          available={["calculate", "share", "save", "report"]}
        />
        {t.lesson && <p><Link href={"/learn/" + t.lesson[0]}>{t.lesson[1]}</Link></p>}
        <Link href="/calculators">{tr("למחשבונים נוספים")} {arrowOf(tr.locale)}</Link>
      </article>
    </SiteFrame>
  );
}

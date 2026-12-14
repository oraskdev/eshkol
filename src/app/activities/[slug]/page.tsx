import { isPlayableActivity } from "@/lib/learning/public-games";
import "@/components/learning/public-preview.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import { coverPath, findGuide, guides, guidePath } from "@/lib/activity-guides";
import { publicMetadata, SITE } from "@/lib/public-site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  return publicMetadata(guidePath(guide), guide.title + " | KitaAlef", guide.description,
    { url: SITE + coverPath(guide), width: 1200, height: 630, alt: guide.cover });
}

export default async function ActivityGuide({ params }: Props) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();
  const playable = isPlayableActivity(guide.slug);
  const nextGuide = guides[(guides.indexOf(guide) + 1) % guides.length];
  const url = SITE + guidePath(guide);
  const breadcrumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "רעיונות לוועד הכיתה", item: SITE + "/class-committee-ideas" },
      { "@type": "ListItem", position: 2, name: guide.occasion, item: url },
    ] };
  const article = { "@context": "https://schema.org", "@type":"Article", headline:guide.title, description:guide.description,
    inLanguage:"he", mainEntityOfPage:url, image:SITE + coverPath(guide), author:{ "@type":"Organization", name:"KitaAlef", url:SITE } };
  return <SiteFrame><article className="market-article activity-guide">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([breadcrumbs, article]) }} />
    <Link href="/class-committee-ideas">לכל הרעיונות לוועד הכיתה</Link>
    <h1>{guide.title}</h1><p className="market-lead">{guide.description}</p>
    <figure className="public-sample" style={{ margin: 0 }}><img className="guide-cover" src={coverPath(guide)} width="1200" height="630" alt={guide.sample + " — " + guide.cover} /></figure>
    {playable && <ResourceActions slug={guide.slug} title={guide.occasion} available={["play","share"]} openingBoard={guide.slug === "first-grade-app" ? "שישה קלפים הפוכים · מצאו שלושה זוגות." : "בחרו תשובה בכל שאלה כדי להתקדם בחידון."} />}
    {guide.steps.map((step) => <section key={step.title}><h2>{step.title}</h2><p>{step.text}</p>

    </section>)}
    {guide.questions.length > 0 && <section><h2>{guide.questions.length === 10 ? "עשר שאלות לחידון של הכיתה שלכם" : "שלוש שאלות לראיון עם בוגרי י״ב"}</h2>
      <ol>{guide.questions.map((q) => <li key={q}>{q}</li>)}</ol></section>}
    <section><h2>מתאים גם לכיתה שלכם?</h2>
      <p>ספרו לנו מה אתם מתכננים. נחזור עם רעיון, הצעת מחיר ופירוט של מה שנצטרך מהוועד ומהצוות.</p>
      <Link className="market-button" href={`/custom-apps?activity=${guide.slug}#contact`}>{guide.cta} ←</Link>
      {!playable && <ResourceActions slug={guide.slug} title={guide.occasion} available={["share"]}/>}
    </section>
    <aside><h2>עוד רעיון לכיתה</h2><Link className="market-textlink" href={guidePath(nextGuide)}>{nextGuide.title} ←</Link></aside>
  </article></SiteFrame>;
}

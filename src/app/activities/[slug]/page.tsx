import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { GraduationQuiz, MemoryDemo, ShareIdea } from "@/components/marketing/GuideDemos";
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
    <img className="guide-cover" src={coverPath(guide)} width="1200" height="630" alt={guide.sample + " — " + guide.cover} />
    {guide.steps.map((step, index) => <section key={step.title}><h2>{step.title}</h2><p>{step.text}</p>
      {index === 0 && guide.slug === "first-grade-app" && <MemoryDemo />}
      {index === 0 && guide.slug === "sixth-grade-graduation-quiz" && <GraduationQuiz />}
    </section>)}
    {guide.questions.length > 0 && <section><h2>{guide.questions.length === 10 ? "עשר שאלות לחידון של הכיתה שלכם" : "שלוש שאלות לראיון עם בוגרי י״ב"}</h2>
      <ol>{guide.questions.map((q) => <li key={q}>{q}</li>)}</ol></section>}
    <section><h2>מתאים גם לכיתה שלכם?</h2>
      <p>ספרו לנו מה אתם מתכננים. נחזור עם רעיון, הצעת מחיר ופירוט של מה שנצטרך מהוועד ומהצוות.</p>
      <Link className="market-button" href={`/?activity=${guide.slug}#contact`}>{guide.cta} ←</Link>
      <ShareIdea text={guide.share + "\n" + url} />
    </section>
    <aside><h2>עוד רעיון לכיתה</h2><Link className="market-textlink" href={guidePath(nextGuide)}>{nextGuide.title} ←</Link></aside>
  </article></SiteFrame>;
}

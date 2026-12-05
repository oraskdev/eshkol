import { PrintPreview } from "@/components/learning/PrintPreview";
import { allWorksheets } from "@/lib/learning/worksheet-catalog";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ResourceActions } from "@/components/learning/ResourceActions";
import {
  channelName,
  categoryName,
  getPublication,
  sectionsOf,
  evidenceOf,
  publicDate,
  type Channel,
} from "@/lib/editorial/read";
import { publicMetadata, SITE, OPERATOR } from "@/lib/public-site";
import { findResource } from "@/lib/learning/catalog";
import { prisma } from "@/lib/db";
import { storyImages } from "@/lib/editorial/images";
export async function storyMeta(channel: Channel, slug: string) {
  const row = await getPublication(channel, slug);
  if (!row) notFound();
  const images = await storyImages(slug);
  return publicMetadata(
    "/" + channel + "/" + slug,
    row.title + " | KitaAlef",
    row.intro,
    {
      url: SITE + images.wide,
      width: 1200,
      height: 675,
      alt: "איור לכתבה: " + row.title,
    },
  );
}
export async function Story({
  channel,
  slug,
}: {
  channel: Channel;
  slug: string;
}) {
  const row = await getPublication(channel, slug);
  if (!row) notFound();
  const path = "/" + channel + "/" + slug,
    key = channel + "-" + slug,
    source = evidenceOf(row.evidence);
  const canonical = SITE + path,
    images = await storyImages(slug);
  const [rating, related] = await Promise.all([
    prisma.learningItem.aggregate({
      where: { slug: key, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.publication.findMany({
      where: {
        channel,
        category: row.category,
        status: "PUBLISHED",
        slug: { not: slug },
      },
      orderBy: { slug: "asc" },
      take: 3,
      select: { slug: true, title: true },
    }),
  ]);
  const revisions = await prisma.editorialRevision.findMany({
    where: { slug },
    orderBy: { at: "desc" },
    take: 10,
    select: { note: true, at: true },
  });
  const json = [
    {
      "@context": "https://schema.org",
      "@type": channel === "news" ? "NewsArticle" : "BlogPosting",
      headline: row.title,
      description: row.intro,
      image: images.schema,
      datePublished: row.publishedAt!.toISOString(),
      dateModified: row.updatedAt.toISOString(),
      author: {
        "@type": "Organization",
        name: row.origin,
        url: SITE + "/news/editorial",
      },
      publisher: {
        "@type": "Organization",
        name: "KitaAlef",
        legalName: OPERATOR,
        logo: { "@type": "ImageObject", url: SITE + "/icons/icon-512.png" },
      },
      articleSection: categoryName(row.category),
      inLanguage: "he",
      mainEntityOfPage: canonical,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: channelName[channel],
          item: SITE + "/" + channel,
        },
        { "@type": "ListItem", position: 2, name: row.title, item: canonical },
      ],
    },
  ];
  return (
    <SiteFrame>
      <article
        className={"library editorial-story " + channel + "-story"}
        data-edition={channel === "magazine" ? row.version : undefined}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(json).replace(/</g, "\\u003c"),
          }}
        />
        <nav>
          <Link href={"/" + channel}>{channelName[channel]}</Link>
          {channel === "magazine" && (
            <>
              {" "}
              /{" "}
              <Link href={"/magazine/category/" + row.category}>
                {categoryName(row.category)}
              </Link>
            </>
          )}
        </nav>
        <h1>{row.title}</h1>
        <p>{row.intro}</p>
        <p>
          <Link href="/news/editorial">{row.origin}</Link> ·{" "}
          <time dateTime={row.publishedAt!.toISOString()}>
            {publicDate(row.publishedAt!)}
          </time>
          {+row.updatedAt - +row.publishedAt! > 86400000 &&
            " · עודכן " + publicDate(row.updatedAt)}
        </p>
        <figure className="story-hero">
          <img
            src={images.wide}
            width="1200"
            height="675"
            alt={"איור לכתבה: " + row.title}
            fetchPriority="high"
          />
        </figure>
        <PrintPreview item={key} title={row.title} />
        {sectionsOf(row.sections).length > 3 && (
          <details>
            <summary>תוכן המדריך</summary>
            <ol>
              {sectionsOf(row.sections).map((s, i) => (
                <li key={i}>
                  <a href={"#section-" + i}>{s.heading}</a>
                </li>
              ))}
            </ol>
          </details>
        )}
        {sectionsOf(row.sections).map((s, i) => (
          <section key={s.heading} id={"section-" + i}>
            <h2>{s.heading}</h2>
            <p>{s.text}</p>
          </section>
        ))}
        {(channel === "news" || source.length > 0) && (
          <section>
            <h2>מקורות ואימות</h2>
            <p>
              {channel === "magazine"
                ? "המקורות ששימשו לכתיבת הפעילות."
                : slug.startsWith("skywatch-")
                  ? "העדכון האוטומטי נבדק מול מדריך נאס״א והרשומה שלו בסדרה החודשית."
                  : slug.startsWith("brief-")
                    ? "כתבה שנערכה ונבדקה בידי עורך על בסיס המקורות המפורטים להלן."
                    : slug.startsWith("release-")
                      ? "עדכון אוטומטי על בסיס רשומת ההפצה והתג הרשמי."
                      : "פרטי העדכון נבדקו מול הפרסומים הרשמיים המופיעים כאן."}{" "}
              האיור נועד להמחשה.
            </p>
            {source.map((s, i) => (
              <p key={s.url}>
                <a href={s.url}>
                  מקור {i + 1} · {new URL(s.url).hostname}
                </a>
              </p>
            ))}
          </section>
        )}
        {revisions.length > 0 && (
          <section>
            <h2>היסטוריית תיקונים</h2>
            {revisions.map((x) => (
              <p key={x.at.toISOString()}>
                {publicDate(x.at)} · {x.note}
              </p>
            ))}
          </section>
        )}
        <h2>להמשך למידה</h2>
        <Link href={"/learn/" + row.resource}>
          {findResource(row.resource)?.title}
        </Link>
        {channel === "magazine" &&
          allWorksheets()
            .filter((w) => w.sourceGuide?.slug === row.slug)
            .map((w) => (
              <p key={w.slug}>
                <Link href={"/worksheets/" + w.slug}>
                  דף העבודה למדריך · {w.title}
                </Link>
              </p>
            ))}
        <ul>
          {related.map((s) => (
            <li key={s.slug}>
              <Link href={"/" + channel + "/" + s.slug}>{s.title}</Link>
            </li>
          ))}
        </ul>
        <p>
          דירוג השימושיות ·{" "}
          {rating._count.rating
            ? rating._avg.rating?.toFixed(1) +
              " מתוך 5 (" +
              rating._count.rating +
              ")"
            : "טרם התקבלו דירוגים"}
        </p>
        <ResourceActions
          version={row.version}
          slug={key}
          title={row.title}
          available={["download", "print", "share", "save", "rate", "report"]}
        />
        <Link href={"/news/editorial#corrections"}>בקשת תיקון</Link>
      </article>
    </SiteFrame>
  );
}

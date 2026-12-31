import { OriginalPrice } from "./OriginalPrice";
import { CampusLab } from "./CampusLab";
import { ExposureLab } from "./ExposureLab";
import { ForecastLab } from "./ForecastLab";
import { EnergyShift } from "./EnergyShift";
import { PlantingMap } from "./PlantingMap";
import { reviewedGuide } from "@/lib/editorial/guide-review";
import { measurementRevisions } from "@/lib/learning/measurement-revisions";
import { isolateMath } from "@/lib/learning/math-direction";
import { TourBudget } from "./TourBudget";
import { VoiceLab } from "./VoiceLab";
import { StudyWindowLab } from "./StudyWindowLab";
import { CredentialLab } from "./CredentialLab";
import { AudienceLab } from "./AudienceLab";
import { GrantLab } from "./GrantLab";
import { MidnightLab } from "./MidnightLab";
import { RateLab } from "./RateLab";
import { ArchiveLab } from "./ArchiveLab";
import { BookingLab } from "./BookingLab";
import { SurveyLab } from "./SurveyLab";
import { LibraryLab } from "./LibraryLab";
import { DeliveryLab } from "./DeliveryLab";
import { PixelLab } from "./PixelLab";
import { editionRevision, modifiedDate, editionsFor, newsAuthor, newsCopy } from "@/lib/editorial/news-editions";
import { localePath, OG_LOCALE, dirOf } from "@/lib/i18n/config";
import { DiceLab } from "./DiceLab";
import { InternCount } from "./InternCount";
import { BatchEnergy } from "./BatchEnergy";
import { SurveyBounds } from "./SurveyBounds";
import { ReadingRates } from "./ReadingRates";
import { SeabedProfile } from "./SeabedProfile";
import { StripScale } from "./StripScale";
import { MonitorDays } from "./MonitorDays";
import { WaitRanges } from "./WaitRanges";
import { RecipeScale } from "./RecipeScale";
import { MapLayers } from "./MapLayers";
import { LightEnergy } from "./LightEnergy";
import { SeedStory } from "./SeedStory";
import { DegreeShare } from "./DegreeShare";
import { StreamMeans } from "./StreamMeans";
import { GrantYears } from "./GrantYears";
import { FollowUp } from "./FollowUp";
import { ArchiveEvidence } from "./ArchiveEvidence";
import { BridgeRoute } from "./BridgeRoute";
import { SolarStorage } from "./SolarStorage";
import { MealForecast } from "./MealForecast";
import { BirdCount } from "./BirdCount";
import { EnergyLab } from "./EnergyLab";
import { NewsLanguages } from "./NewsLanguages";
import { familyPath, familyStages } from "@/lib/learning/family-stages";
import { JoinStrip } from "@/components/learning/JoinStrip";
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
import { getT, translatorFor } from "@/lib/i18n/server";
import { dirOfLang, textLang } from "@/lib/i18n/config";
export async function storyMeta(channel: Channel, slug: string) {
  const original = await getPublication(channel, slug);
  if (!original) notFound();
  const images = await storyImages(slug);
  const t = await getT();
  const row = channel === "news" ? newsCopy(original,t.locale) : original;
  if (!row) notFound();
  const meta = publicMetadata(
    localePath(channel === "news" ? t.locale : "he", "/" + channel + "/" + slug),
    row.title + " | KitaAlef",
    row.intro,
    {
      url: SITE + images.wide,
      width: 1200,
      height: 675,
      alt: t("איור לכתבה:") + " " + row.title,
    },
  );
  if (channel !== "news") return meta;
  return {...meta, authors:[{name:newsAuthor,url:SITE+"/news/editorial"}],
    openGraph:{...meta.openGraph, type:"article" as const, locale:OG_LOCALE[t.locale],
      publishedTime:row.publishedAt!.toISOString(), modifiedTime:modifiedDate(row.updatedAt, editionRevision(slug, t.locale === "he" ? null : editionsFor(original)?.revised ?? null))}};
}
export async function Story({
  channel,
  slug,
}: {
  channel: Channel;
  slug: string;
}) {
  const original = await getPublication(channel, slug);
  if (!original) notFound();
  const reader = await getT();
  const row = channel === "news" ? newsCopy(original,reader.locale) : original;
  if (!row) notFound();
  const translated = channel === "news" && reader.locale !== "he";
  const modified = modifiedDate(row.updatedAt, channel === "news"
    ? editionRevision(slug, translated ? editionsFor(original)?.revised ?? null : null)
    : measurementRevisions["/magazine/" + slug] ?? null);
  const byline = channel === "news" ? newsAuthor : row.origin;
  // An Arabic or Russian guide keeps labels in its own language, whatever the reader's site language.
  const lang = textLang(row.title);
  const t = channel === "news" ? reader : lang ? translatorFor(lang) : reader;
  const path = "/" + channel + "/" + slug,
    key = channel + "-" + slug,
    source = evidenceOf(row.evidence);
  const canonical = SITE + localePath(translated ? t.locale : "he",path),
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
      dateModified: modified,
      author: {
        "@type": "Organization",
        name: byline,
        url: SITE + "/news/editorial",
      },
      publisher: {
        "@type": "Organization",
        name: "KitaAlef",
        legalName: OPERATOR,
        logo: { "@type": "ImageObject", url: SITE + "/icons/icon-512.png" },
      },
      articleSection: t(categoryName(row.category)),
      inLanguage: channel==="news" ? t.locale : lang ?? "he",
      ...(channel==="news" ? {citation:source.map(s=>s.url),url:canonical} : {}),
      mainEntityOfPage: canonical,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: t(channelName[channel]),
          item: SITE + localePath(translated ? t.locale : "he","/" + channel),
        },
        { "@type": "ListItem", position: 2, name: row.title, item: canonical },
      ],
    },
  ];
  return (
    <SiteFrame>
      <article
        className={"library editorial-story " + channel + "-story"}
        lang={channel==="news" ? t.locale : lang}
        dir={channel==="news" ? dirOf(t.locale) : lang ? dirOfLang(lang) : undefined}
        data-edition={channel === "magazine" ? row.version : undefined}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(json).replace(/</g, "\\u003c"),
          }}
        />
        <nav>
          <Link href={localePath(translated ? t.locale : "he","/" + channel)}>{t(channelName[channel])}</Link>
          {channel === "magazine" && (
            <>
              {" "}
              /{" "}
              <Link href={"/magazine/category/" + row.category}>
                {t(categoryName(row.category))}
              </Link>
            </>
          )}
        </nav>
        {channel === "news" && editionsFor(original) && <NewsLanguages path={path} locale={t.locale} />}
        <h1>{isolateMath(row.title)}</h1>
        <p>{isolateMath(row.intro)}</p>
        <p>
          <Link href="/news/editorial">{byline}</Link> ·{" "}
          <time dateTime={row.publishedAt!.toISOString()}>
            {publicDate(row.publishedAt!, t.locale)}
          </time>
          {Date.parse(modified) - +row.publishedAt! > 86400000 &&
            " · " + t("עודכן") + " " + publicDate(new Date(modified), t.locale)}
        </p>
        <figure className="story-hero">
          <img
            src={images.wide}
            width="1200"
            height="675"
            alt={t("איור לכתבה:") + " " + row.title}
            fetchPriority="high"
          />
        </figure>
        {sectionsOf(row.sections).length > 3 && (
          <details>
            <summary>{t("תוכן המדריך")}</summary>
            <ol>
              {sectionsOf(row.sections).map((s, i) => (
                <li key={i}>
                  <a href={"#section-" + i}>{isolateMath(s.heading)}</a>
                </li>
              ))}
            </ol>
          </details>
        )}
        {sectionsOf(row.sections).map((s, i) => (
          <section key={s.heading} id={"section-" + i}>
            <h2>{isolateMath(s.heading)}</h2>
            <p>{isolateMath(s.text)}</p>
          </section>
        ))}
        {channel === "news" && slug === "utah-stream-cities" && editionsFor(original) && <StreamMeans locale={t.locale} />}
        {channel === "news" && slug === "gardner-degree-share" && editionsFor(original) && <DegreeShare locale={t.locale} />}
        {channel === "news" && slug === "clemson-internship-goal" && editionsFor(original) && <InternCount locale={t.locale} />}
        {channel === "news" && slug === "washu-light-magnetism" && editionsFor(original) && <BatchEnergy locale={t.locale} />}
        {channel === "news" && slug === "marquette-king-service-series" && editionsFor(original) && <SurveyBounds locale={t.locale} />}
        {channel === "news" && slug === "hawaii-research-list" && editionsFor(original) && <ReadingRates locale={t.locale} />}
        {channel === "news" && slug === "boise-geology-mentoring" && editionsFor(original) && <SeabedProfile locale={t.locale} />}
        {channel === "news" && slug === "exeter-mistletoe-record-scale" && editionsFor(original) && <StripScale locale={t.locale} />}
        {channel === "news" && slug === "berkeley-oakland-air-grid" && editionsFor(original) && <MonitorDays locale={t.locale} />}
        {channel === "news" && slug === "uncg-document-wait" && editionsFor(original) && <WaitRanges locale={t.locale} />}
        {channel === "news" && slug === "utah-sardinia-recipes" && editionsFor(original) && <RecipeScale locale={t.locale} />}
        {channel === "news" && slug === "hilo-geography-boards" && editionsFor(original) && <MapLayers locale={t.locale} />}
        {channel === "news" && slug === "washu-light-patterns" && editionsFor(original) && <LightEnergy locale={t.locale} />}
        {channel === "news" && slug === "maui-preschool-books" && editionsFor(original) && <SeedStory locale={t.locale} />}
        {channel === "news" && slug === "hawaii-agriculture-grants" && editionsFor(original) && <GrantYears locale={t.locale} />}
        {channel === "news" && slug === "manoa-followup-student-study" && editionsFor(original) && <FollowUp locale={t.locale} />}
        {channel === "news" && slug === "colby-senate-archive" && editionsFor(original) && <ArchiveEvidence locale={t.locale} />}
        {channel === "news" && slug === "berkeley-virtual-city-route" && editionsFor(original) && <BridgeRoute locale={t.locale} />}
        {channel === "news" && slug === "clemson-solar-commute" && editionsFor(original) && <SolarStorage locale={t.locale} />}
        {channel === "news" && slug === "milwaukee-cafeteria-forecast" && editionsFor(original) && <MealForecast locale={t.locale} />}
        {channel === "news" && slug === "springs-valley-bird-count" && editionsFor(original) && <BirdCount locale={t.locale} />}
        {channel === "news" && slug === "boise-music-tour-budget" && <TourBudget locale={t.locale} />}
        {channel === "news" && slug === "hechinger-school-insurance-percent" && editionsFor(original) && <OriginalPrice locale={t.locale} />}
        {channel === "news" && slug === "hechinger-institution-campus-count" && editionsFor(original) && <CampusLab locale={t.locale} />}
        {channel === "news" && slug === "colby-photography-exposure-time" && editionsFor(original) && <ExposureLab locale={t.locale} />}
        {channel === "news" && slug === "exeter-contrail-prediction" && editionsFor(original) && <ForecastLab locale={t.locale} />}
        {channel === "news" && slug === "science-fair-alumni-grid-questions" && editionsFor(original) && <EnergyShift locale={t.locale} />}
        {channel === "news" && slug === "georgia-grow-back-campus-design" && editionsFor(original) && <PlantingMap locale={t.locale} />}
        {channel === "news" && slug === "leeds-winter-study-access" && editionsFor(original) && <StudyWindowLab locale={t.locale} />}
        {channel === "news" && slug === "milwaukee-credentials-count" && editionsFor(original) && <CredentialLab locale={t.locale} />}
        {channel === "news" && slug === "marquette-views-users-sessions" && editionsFor(original) && <AudienceLab locale={t.locale} />}
        {channel === "news" && slug === "carolina-award-average-bound" && editionsFor(original) && <GrantLab locale={t.locale} />}
        {channel === "news" && slug === "skywatch-2026-12-13" && editionsFor(original) && <MidnightLab locale={t.locale} />}
        {channel === "news" && slug === "okuma-research-and-fiction" && <VoiceLab locale={t.locale} />}
        {channel === "news" && slug === "york-documentation-study" && <RateLab locale={t.locale} />}
        {channel === "news" && slug === "fromkin-archive-proposals" && <ArchiveLab locale={t.locale} />}
        {channel === "news" && slug === "york-first-customer-pilot" && <BookingLab locale={t.locale} />}
        {channel === "news" && slug === "groundwater-plan-representation" && <SurveyLab locale={t.locale} />}
        {channel === "news" && slug === "ecu-plain-language-oversight" && <LibraryLab locale={t.locale} />}
        {channel === "news" && slug === "wisconsin-supplier-pitch" && <DeliveryLab locale={t.locale} />}
        {channel === "news" && slug === "canada-computing-collections" && <PixelLab locale={t.locale} />}
        {channel === "news" && slug === "missouri-game-reconstructions" && <DiceLab locale={t.locale} />}
        {channel === "news" && slug === "colombia-student-microgrid" && <EnergyLab locale={t.locale} />}
        {(channel === "news" || source.length > 0) && (
          <section>
            <h2>{t("מקורות ואימות")}</h2>
            <p>
              {channel === "magazine"
                ? t("המקורות ששימשו לכתיבת הפעילות.")
                : slug.startsWith("skywatch-")
                  ? t("העדכון האוטומטי נבדק מול מדריך נאס״א והרשומה שלו בסדרה החודשית.")
                  : slug.startsWith("brief-")
                    ? t("כתבה שנערכה ונבדקה בידי עורך על בסיס המקורות המפורטים להלן.")
                    : slug.startsWith("release-")
                      ? t("עדכון אוטומטי על בסיס רשומת ההפצה והתג הרשמי.")
                      : t("פרטי העדכון נבדקו מול הפרסומים הרשמיים המופיעים כאן.")}{" "}
              {t("האיור נועד להמחשה.")}
            </p>
            {source.map((s, i) => (
              <p key={s.url}>
                <a href={s.url}>
                  {t("מקור")} {i + 1} · {new URL(s.url).hostname}
                </a>
              </p>
            ))}
          </section>
        )}
        {translated ? <p><a href={path} lang="he" dir="rtl">{original.title}</a></p> : <>
        {revisions.length > 0 && (
          <section>
            <h2>{t("היסטוריית תיקונים")}</h2>
            {revisions.map((x) => (
              <p key={x.at.toISOString()}>
                {publicDate(x.at, t.locale)} · {x.note}
              </p>
            ))}
          </section>
        )}
        <h2>{t("להמשך למידה")}</h2>
        {channel === "magazine" && familyStages.filter(s => s.edition === slug).map(stage =>
          <p key={stage.slug} lang="he" dir="rtl"><Link href={familyPath(stage)}>{stage.title}</Link></p>
        )}
        <Link href={"/learn/" + row.resource}>
          {isolateMath(findResource(row.resource)?.title ?? "")}
        </Link>
        {channel === "magazine" &&
          allWorksheets()
            .filter((w) => w.sourceGuide?.slug === row.slug)
            .map((w) => (
              <p key={w.slug}>
                <Link href={"/worksheets/" + w.slug}>
                  {t("דף העבודה למדריך")} · {isolateMath(w.title)}
                </Link>
              </p>
            ))}
        <ul>
          {related.map((s) => reviewedGuide(s)).map((s) => (
            <li key={s.slug}>
              <Link href={"/" + channel + "/" + s.slug}>{isolateMath(s.title)}</Link>
            </li>
          ))}
        </ul>
        {rating._count.rating > 0 && (
          <p>
            {t("דירוג השימושיות")} · {rating._avg.rating?.toFixed(1)} {t("מתוך 5")} ({rating._count.rating})
          </p>
        )}
        <PrintPreview item={key} title={row.title} lang={lang} />
        <ResourceActions
          version={row.version}
          slug={key}
          title={row.title}
          lang={lang}
          available={["download", "print", "share", "save", "rate", "report"]}
        />
        </>}
        <JoinStrip kind="story" />
        <Link href={"/news/editorial#corrections"}>{t("בקשת תיקון")}</Link>
      </article>
    </SiteFrame>
  );
}

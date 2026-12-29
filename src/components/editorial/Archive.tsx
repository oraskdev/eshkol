import { NewsActivities } from "./NewsActivities";
import { NewsEvidence } from "./NewsEvidence";
import evidence from "./NewsEvidence.module.css";
import { isolateMath } from "@/lib/learning/math-direction";
import { activities } from "@/lib/editorial/news-activities";
import { ShelfSample, censusStory } from "./ShelfSample";
import { CountingReaders, countingStory } from "./CountingReaders";
import { matchNews } from "@/lib/editorial/news-search";
import { editionsFor, newsFeed } from "@/lib/editorial/news-editions";
import { localePath } from "@/lib/i18n/config";
import { NewsLanguages } from "./NewsLanguages";
import { JoinStrip } from "@/components/learning/JoinStrip";
import { MoreItems } from "@/components/learning/MoreItems";
import { FamilyLinks } from "@/components/learning/FamilyLinks";
import { textLang, titleAttrs, type ContentLang } from "@/lib/i18n/config";
import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { prisma } from "@/lib/db";
import { reviewedGuide, reviewedGuidesMatching } from "@/lib/editorial/guide-review";
import { imageVersions, storyImage } from "@/lib/editorial/images";
import { categories, type Category } from "@/lib/editorial/categories";
import {
  channelName,
  categoryName,
  publicDate,
  type Channel,
} from "@/lib/editorial/read";
import { getT } from "@/lib/i18n/server";

/** Cards shown at once; older ones are folded below. */
const FIRST = 18;
const guideLanguages: [ContentLang, string][] = [["ar", "מדריכים בערבית"], ["ru", "מדריכים ברוסית"]];

export async function Archive({
  channel,
  query,
  category,
}: {
  channel: Channel;
  query?: string;
  category?: string;
}) {
  const t = await getT();
  const title = t(
      category ? categories[category as Category][0] : channelName[channel],
    ),
    q = (query || "").trim().slice(0, 100);
  const localized = channel === "news" && t.locale !== "he";
  const publications = await prisma.publication.findMany({
    where: {
      channel,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
      ...(category ? { category } : {}),
      ...(q && channel !== "news"
        ? { OR: [{ title: { contains: q } }, { intro: { contains: q } }, { slug: { in: reviewedGuidesMatching(q) } }] }
        : {}),
    },
    orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
    select: {
      ...(channel === "news" ? { sections:true } : {}),
      title: true,
      intro: true,
      slug: true,
      category: true,
      publishedAt: true,
    },
  });
  const rows = channel === "news" && (localized || q) ? publications.flatMap(row => {
    const match = matchNews({ ...row, sections: "sections" in row ? row.sections : null }, t.locale, q);
    return match ? [match] : [];
  }) : publications.map((row) => reviewedGuide(row));
  // Verify against the original text, before translation and search excerpts.
  const linkedActivities = channel === "news" ? activities.filter(activity => {
    const original = publications.find(row => row.slug === activity.slug);
    return original && editionsFor({ ...original, sections: "sections" in original ? original.sections : null })
      && rows.some(row => row.slug === activity.slug);
  }) : [];
  const overview = channel === "magazine" && !category && !q;
  // Guides written in Arabic or Russian get their own labelled sections instead of mixing into the Hebrew list.
  const inLanguage = (lang?: ContentLang) => channel === "news" ? (lang ? [] : rows) : rows.filter((r) => textLang(r.title) === lang);
  const main = inLanguage();
  const versions = await imageVersions(rows.map((r) => r.slug));
  function cards(group: typeof rows) {
    return (
      <div className="resource-grid">
        {group.map((r) => (
          <Link key={r.slug} href={localePath(localized ? t.locale : "he", "/" + channel + "/" + r.slug)} className="story-card">
            <img
              src={storyImage(r.slug, "card", versions.get(r.slug))}
              width="640"
              height="360"
              alt=""
              loading="lazy"
              decoding="async"
            />
            <small>
              {t(categoryName(r.category))} · {publicDate(r.publishedAt!, t.locale)}
            </small>
            <strong {...titleAttrs(r.title)}>{isolateMath(r.title)}</strong>
            <p {...titleAttrs(r.title)}>{isolateMath(r.intro)}</p>
          </Link>
        ))}
      </div>
    );
  }
  return (
    <SiteFrame>
      <section className={"library " + channel + "-archive"}>
        <h1>{title}</h1>
        {channel === "news" && <NewsLanguages path="/news" locale={t.locale} />}
        <p>
          {channel === "news"
            ? t("עדכונים ממקורות ראשוניים וקישורים להתנסות בכיתה.")
            : t("מדריכים שאפשר לנסות בבית, בגן, בכיתה ובאקדמיה. בחרו מדור לפי קהל או נושא, או חפשו פעילות לפי שאלה.")}
        </p>
        {channel === "magazine" && (
          <nav aria-label={t("מדורי המגזין")} className="learn-buttons">
            {Object.entries(categories).map(([key, [name]]) => (
              <Link key={key} href={"/magazine/category/" + key}>
                {t(name)}
              </Link>
            ))}
          </nav>
        )}
        <form className="library-filter">
          <label>
            {channel === "news" ? t("חיפוש בחדשות") : t("חיפוש במדריכים")}
            <input name="q" maxLength={100} defaultValue={q} />
          </label>
          <button>{t("חיפוש")}</button>
        </form>
        {channel === "news" && (!q || linkedActivities.length > 0) && (
          <a href="#news-activities" className={evidence.jump}>{t("מהחדשות אל הכיתה")}</a>
        )}
        {channel === "news" && rows.length > 0 && (
          <h2 id="news-results" tabIndex={-1} style={{ scrollMarginTop: "7rem" }}>
            {q ? t("תוצאות בחדשות") : t("כתבות מהחדשה לישנה")} <bdi>({rows.length})</bdi>
          </h2>
        )}
        {overview
          ? Object.entries(categories).map(([key, [name]]) => {
              const recent = main.filter((r) => r.category === key).slice(0, 3);
              return (
                recent.length > 0 && (
                  <section key={key}>
                    <h2>{t(name)}</h2>
                    {cards(recent)}
                    <p>
                      <Link href={"/magazine/category/" + key}>
                        {t("לכל המדריכים במדור")} {t(name)}
                      </Link>
                    </p>
                  </section>
                )
              );
            })
          : (
            <>
              {cards(main.slice(0, FIRST))}
              <MoreItems count={main.length - FIRST} title={t(channel === "news" ? "כתבות קודמות" : "עוד מדריכים במדור")}>{cards(main.slice(FIRST))}</MoreItems>
            </>
          )}
        {guideLanguages.map(([lang, name]) => {
          const group = inLanguage(lang);
          return group.length > 0 && (
            <section key={lang} id={"guides-" + lang}>
              <h2>{t(name)}</h2>
              {cards(overview ? group.slice(0, 6) : group)}
              {overview && (
                <nav aria-label={t(name)} className="learn-buttons">
                  {Object.entries(categories).filter(([key]) => group.some((r) => r.category === key)).map(([key, [title]]) => (
                    <Link key={key} href={"/magazine/category/" + key + "#guides-" + lang}>{t(title)}</Link>
                  ))}
                </nav>
              )}
            </section>
          );
        })}
        {channel === "news" && (!q || linkedActivities.length > 0) && (
          <NewsActivities>
            <h2 id="news-activities" tabIndex={-1} style={{ scrollMarginTop: "7rem" }}>{t("מהחדשות אל הכיתה")}</h2>
            {!q && <NewsEvidence locale={t.locale} available={linkedActivities} />}
            {q && <ul className={evidence.matches}>
              {linkedActivities.map(({slug, anchor, title}) => (
                <li key={slug}>
                  <a href={localePath(t.locale, "/news/" + slug) + "#" + anchor}>{title[t.locale]}</a>
                </li>
              ))}
            </ul>}
            {!q && <>
              <CountingReaders locale={t.locale} showStory={rows.some(row => row.slug === countingStory)} />
              <ShelfSample locale={t.locale} showStory={rows.some(row => row.slug === censusStory)} />
              <MoreItems count={linkedActivities.length} title={t("שאלות לכיתה מתוך הכתבות")}>
                <ul>
                  {linkedActivities.map(activity => (
                    <li key={activity.slug}>
                      <a href={localePath(t.locale, "/news/" + activity.slug) + "#" + activity.anchor}>
                        {activity.title[t.locale]}
                      </a>
                    </li>
                  ))}
                </ul>
              </MoreItems>
            </>}
          </NewsActivities>
        )}
        {t.locale === "he" && !q && !category && <FamilyLinks />}
        {!q && <JoinStrip kind="story" />}
        {!rows.length && (
          <p>
            {q
              ? t("לא נמצאו תוצאות לחיפוש הזה.")
              : t("עדיין אין ידיעות שעברו את בדיקות הפרסום. הסריקה הבאה מתבצעת אוטומטית.")}
          </p>
        )}
        <Link href={channel==="news" ? newsFeed(t.locale) : "/rss/magazine.xml"}>{t("עדכונים ב־RSS")}</Link> ·{" "}
        <Link href="/news/editorial">{t("מקורות, מדיניות ותיקונים")}</Link>
      </section>
    </SiteFrame>
  );
}

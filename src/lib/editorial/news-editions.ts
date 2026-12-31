import { createHash } from "node:crypto";
import translations from "../../../content/news/editions.json";
import { LOCALES, type Locale } from "../i18n/config";

export const recentNewsLimit = 1000;
export const recentNewsDuration = 48 * 3600000;
export const newsAuthor = "KitaAlef Team";
export const newsFeed = (lang: Locale) => "/rss/news" + (lang === "he" ? "" : "-" + lang) + ".xml";

type Original = { slug: string; title: string; intro: string; sections: unknown };
type Edition = (typeof translations)[keyof typeof translations];
const catalogue: Readonly<Record<string, Edition>> = translations;

// Only call with a public, published row. Revisions invalidate every
// translation until editors have reviewed and rebound the corrected text.
export function originalDigest(row: Original) {
  if (!Array.isArray(row.sections)) return "";
  const sections = row.sections.map(s => [s?.heading, s?.text]);
  return createHash("sha256").update(JSON.stringify([row.title,row.intro,sections])).digest("hex");
}
export function editionsFor(row: Original) {
  if (!Object.hasOwn(catalogue, row.slug)) return null;
  const entry = catalogue[row.slug];
  return entry.digest === originalDigest(row) ? entry : null;
}
// Only used for a published original with missing translations. A digest
// mismatch means the existing translations need review against the current text.
export function hasTranslationRecord(slug: string) {
  return Object.hasOwn(catalogue, slug);
}
export function newsCopy<T extends Original>(row:T, locale:Locale): T | null {
  if (locale === "he") return row;
  const translations = editionsFor(row);
  return translations ? { ...row, ...translations[locale] } : null;
}
// Shared artwork and classroom activities change all four pages.
const sharedRevisions: Readonly<Record<string, string>> = {
  "clemson-internship-goal": "2026-12-31T16:50:17.675Z",
  "washu-light-magnetism": "2026-12-31T17:47:04.558Z",
  "marquette-king-service-series": "2026-12-31T18:50:50.377Z",
  "hawaii-research-list": "2026-12-31T19:46:24.471Z",
  "boise-geology-mentoring": "2026-12-31T15:50:15.347Z",
  "exeter-mistletoe-record-scale": "2026-12-31T14:50:59.325Z",
  "berkeley-oakland-air-grid": "2026-12-31T13:49:57.983Z",
  "uncg-document-wait": "2026-12-31T12:47:35.737Z",
  "utah-sardinia-recipes": "2026-12-31T11:52:49.867Z",
  "hilo-geography-boards": "2026-12-31T10:50:51.383Z",
  "washu-light-patterns": "2026-12-31T09:47:39.342Z",
  "maui-preschool-books": "2026-12-31T08:47:08.893Z",
  "gardner-degree-share": "2026-12-31T07:50:56.545Z",
  "utah-stream-cities": "2026-12-31T04:45:42.388Z",
  "hawaii-agriculture-grants": "2026-12-30T20:46:38.046Z",
  "manoa-followup-student-study": "2026-12-30T17:47:51.851Z",
  "colby-senate-archive": "2026-12-30T14:45:21.924Z",
  "berkeley-virtual-city-route": "2026-12-30T11:51:08.136Z",
  "clemson-solar-commute": "2026-12-30T08:47:10.261Z",
  "milwaukee-cafeteria-forecast": "2026-12-30T05:44:24.650Z",
  "springs-valley-bird-count": "2026-12-30T02:44:31.210Z",
  "hechinger-school-insurance-percent": "2026-12-29T02:49:08.847Z",
  "hechinger-institution-campus-count": "2026-12-28T07:45:46.000Z",
  "colby-photography-exposure-time": "2026-12-28T05:43:38.000Z",
  "exeter-contrail-prediction": "2026-12-28T01:48:39.000Z",
  "science-fair-alumni-grid-questions": "2026-12-27T19:47:35.000Z",
  "georgia-grow-back-campus-design": "2026-12-27T17:47:33.000Z",
  "leeds-winter-study-access": "2026-12-27T15:52:25.000Z",
  "milwaukee-credentials-count": "2026-12-27T13:47:53.000Z",
  "marquette-views-users-sessions": "2026-12-27T11:49:41.000Z",
  "library-of-congress-primary-source-module": "2026-12-27",
  "library-of-congress-economics-newspaper-ad": "2026-12-27",
  // First live lesson release 7ff9f822. The original story appeared earlier that day.
  "carolina-award-average-bound": "2026-12-27T07:33:01.109Z",
  "skywatch-2026-12-13": "2026-12-27",
  "boise-music-tour-budget": "2026-12-22",
  "okuma-research-and-fiction": "2026-12-21",
  "york-documentation-study": "2026-12-21",
  "fromkin-archive-proposals": "2026-12-21",
  "york-first-customer-pilot": "2026-12-21",
  "groundwater-plan-representation": "2026-12-21",
  "ecu-plain-language-oversight": "2026-12-21",
  "wisconsin-supplier-pitch": "2026-12-21",
  "canada-computing-collections": "2026-12-21",
  "missouri-game-reconstructions": "2026-12-21",
  "colombia-student-microgrid": "2026-12-21",
  "library-of-congress-census-punch-cards": "2026-12-20",
};

export function editionRevision(slug: string, translated: string | null) {
  const shared = Object.hasOwn(sharedRevisions, slug) ? sharedRevisions[slug] : null;
  return shared && (!translated || shared > translated) ? shared : translated;
}

export function modifiedDate(updatedAt: Date, revised: string | null) {
  const updated = updatedAt.toISOString();
  // Revisions are UTC dates or full UTC instants. A date alone sorts before
  // a timestamp on that day, preserving a more precise publication or correction.
  return revised && revised > updated ? revised : updated;
}

export function publicationVariants<T extends Original & {channel:string}>(row:T) {
  const entry = row.channel === "news" ? editionsFor(row) : null;
  const languages: readonly Locale[] = entry ? LOCALES : ["he"];
  return languages.map(language=>({
    ...row, language, title: language === "he" ? row.title : entry![language].title,
    revised: editionRevision(row.slug, language === "he" ? null : entry!.revised),
  }));
}

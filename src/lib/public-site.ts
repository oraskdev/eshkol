import { familyPath, familyStages } from "./learning/family-stages";
import { coloringPages } from "./learning/coloring";
import { editorialPublic } from "./learning/editorial-supplement";
import { studioItems } from "./learning/studio";
import { calendars } from "./learning/calendar-collections";
import { instruments } from "./learning/tool-catalog";
import { gameIndex } from "./learning/game-index";
import { worksheets } from "./learning/worksheet-catalog";
import { categories } from "./editorial/categories";
import type { Metadata } from "next";
import { resources, centers } from "./learning/catalog";
import { guides, guidePath, coverPath } from "./activity-guides";
import { GRADE_PAGES, GRADE_SUBJECTS, gradePath } from "./learning/grade-pages";
import { gradeSubjectPages } from "./learning/grade-subjects";

export const SITE = "https://kitaalef.com";
export const SALES = "Sales@kitaalef.com";
export const OPERATOR = "כיתה אלף קום";
// Name variants people type when searching for the site (Google site-name alternateName).
export const BRAND_ALTERNATES = ["Kita Alef", "כיתה אלף"];
export const PUBLIC_PATHS = [
  ...familyStages.map(familyPath),
  "/coloring",
  ...coloringPages.map(p => "/coloring/" + p.slug),
  "/worksheets/collections/grade-1/english",
  ...GRADE_PAGES.map(gradePath),
  ...gradeSubjectPages().map((p) => p.path),
  "/hanukkah",
  ...studioItems.map((s) => "/studio/" + s.slug),
  ...calendars.map((c) => "/calendars/" + c.slug),
  ...instruments.map((t) => "/tools/" + t.slug),
  ...gameIndex.map(([key]) => "/games/" + key),
  ...worksheets.map((w) => "/worksheets/" + w.slug),
  "/",
  "/magazine",
  "/news",
  "/news/editorial",
  ...Object.keys(categories).map((c) => "/magazine/category/" + c),
  "/custom-apps",
  ...Object.keys(centers).map((s) => "/" + s),
  ...resources.map((r) => "/learn/" + r.slug),
  "/about",
  // Guide for new immigrants (olim) and Russian-speaking students, with Russian materials.
  "/russian",
  // Free pre-registration for private tutors.
  "/tutors",
  "/stock-market-for-kids",
  "/stock-market-for-kids/charts",
  "/class-committee-ideas",
  "/accessibility",
  "/cookies",
  ...guides.map(guidePath),
];

export const allPublicPaths = () =>
  PUBLIC_PATHS.concat(editorialPublic().canonicals);

export const COVER_PATHS = guides.map(coverPath);

const BRAND_SUFFIX = " | KitaAlef";
const TITLE_MAX = 65;
const DESCRIPTION_MAX = 158;

/** Google shows about 60 characters: drop the brand suffix before it pushes the topic out of view. */
export function searchTitle(title: string) {
  const t = title.trim();
  return t.length > TITLE_MAX && t.endsWith(BRAND_SUFFIX) ? t.slice(0, -BRAND_SUFFIX.length) : t;
}

/** Keep descriptions whole: cut long ones at a sentence end, or else at a word, instead of mid-word. */
export function searchDescription(description: string) {
  const d = description.replace(/\s+/g, " ").trim();
  if (d.length <= DESCRIPTION_MAX) return d;
  const head = d.slice(0, DESCRIPTION_MAX);
  const sentence = Math.max(...[". ", "? ", "! ", "؟ "].map((end) => head.lastIndexOf(end)));
  if (sentence >= 80) return head.slice(0, sentence + 1);
  const word = head.slice(0, DESCRIPTION_MAX - 1).lastIndexOf(" ");
  return head.slice(0, word > 0 ? word : DESCRIPTION_MAX - 1).replace(/[,،;:\s–-]+$/, "") + "…";
}

/** BreadcrumbList structured data from [name, path] pairs, ending with the current page. */
export function breadcrumbLd(items: readonly (readonly [string, string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(path, SITE).href,
    })),
  };
}

export function publicMetadata(
  path: (typeof PUBLIC_PATHS)[number],
  fullTitle: string,
  fullDescription: string,
  shareImage?: { url: string; width: number; height: number; alt: string },
): Metadata {
  const title = searchTitle(fullTitle);
  const description = searchDescription(fullDescription);
  const url = new URL(path, SITE).href;
  const image = shareImage ?? {
    url: SITE + "/icons/social-card.webp",
    width: 1200,
    height: 630,
    alt: "KitaAlef · כל ישראל לומדת",
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description,
      url,
      siteName: "KitaAlef",
      locale: "he_IL",
      type:
        (path.startsWith("/magazine/") &&
          !path.startsWith("/magazine/category/")) ||
        (path.startsWith("/news/") && path !== "/news/editorial")
          ? "article"
          : "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

// The browser's static catalogue can predate a grade hub enabled by published worksheets.
const gradeSubjectRoutes = new Set(GRADE_PAGES.flatMap(grade =>
  GRADE_SUBJECTS.filter(s => !("grades" in s) || s.grades.some(id => id === grade.slug))
    .map(subject => gradePath(grade) + "/" + subject.slug)
));

export function publicBrowsingPath(path: string) {
  return (
    PUBLIC_PATHS.includes(path) ||
    gradeSubjectRoutes.has(path) ||
    /^\/(magazine|news|learn|worksheets)\/[a-z0-9-]{1,68}$/.test(path)
  );
}

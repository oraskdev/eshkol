import type { Locale } from "@/lib/i18n/config";

/**
 * Search-result wording for lesson pages. Search Console showed lessons ranking on the first
 * page with few clicks: the old title ended with the school subject, which searchers do not
 * type, and long intros were cut mid-sentence. The title now says what the page offers and the
 * description ends on a whole sentence. Every lesson has an explanation and a worked example,
 * so the promise holds for all of them.
 */
const BRAND = " | KitaAlef";
const TITLE_MAX = 65;
const DESCRIPTION_MAX = 155;

const TITLE_HOOK: Record<Locale, string> = {
  he: "הסבר פשוט עם דוגמה",
  ar: "شرح مبسّط مع مثال",
  ru: "простое объяснение с примером",
  en: "simple explanation with an example",
};
const DESCRIPTION_HOOK: Record<Locale, string> = {
  he: "עם דוגמה ברורה.",
  ar: "مع مثال واضح.",
  ru: "С понятным примером.",
  en: "With a clear example.",
};

type Lesson = { title: string; intro: string; searchDescription?: string };

/** The offer when it fits, else the subject as before, else the bare title: never a cut title. */
export function lessonTitle(lesson: Lesson, subject: string, lang: Locale): string {
  if (lesson.searchDescription) return lesson.title + BRAND;
  for (const tail of [TITLE_HOOK[lang], subject]) {
    const full = lesson.title + " · " + tail + BRAND;
    if (full.length <= TITLE_MAX) return full;
  }
  return lesson.title + BRAND;
}

/** The intro up to a whole sentence (or whole word) that fits, then the example note. */
export function lessonDescription(lesson: Lesson, lang: Locale): string {
  if (lesson.searchDescription) return lesson.searchDescription;
  const hook = DESCRIPTION_HOOK[lang];
  const budget = DESCRIPTION_MAX - hook.length - 1;
  const intro = lesson.intro.trim();
  if (intro.length <= budget) return intro + (/[.!?؟…]$/.test(intro) ? " " : ". ") + hook;
  const head = intro.slice(0, budget + 1);
  const sentence = Math.max(...[". ", "! ", "? ", "؟ ", "; ", "؛ "].map((end) => head.lastIndexOf(end)));
  if (sentence >= 60) return head.slice(0, sentence + 1) + " " + hook;
  const word = head.slice(0, budget - 1).lastIndexOf(" ");
  return head.slice(0, word > 0 ? word : budget - 1).replace(/[,،;؛:\s]+$/, "") + "… " + hook;
}

/** Breadcrumb trail for search results, matching the visible trail on the page. */
export function lessonBreadcrumbs(site: string, slug: string, title: string, home: string, library: string) {
  const crumbs: [string, string][] = [
    [home, site + "/"],
    [library, site + "/learn"],
    [title, site + "/learn/" + slug],
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
  };
}

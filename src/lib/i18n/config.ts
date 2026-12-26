/** Site languages. Hebrew is the source language and lives at the unprefixed URLs. */
export const LOCALES = ["he", "ar", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
/** URL prefixes of the non-Hebrew site languages: "/ar", "/en", "/ru". */
export const LOCALE_PREFIXES = LOCALES.filter((l) => l !== "he").map((l) => "/" + l);
export const DEFAULT_LOCALE: Locale = "he";
export const LOCALE_COOKIE = "kita_locale";
export const LOCALE_HEADER = "x-kita-locale";
export const PATH_HEADER = "x-kita-path";
/** How the proxy chose the language: "prefix" for /ar/..., /en/..., /ru/... URLs, "cookie" for a saved choice. */
export const LOCALE_SOURCE_HEADER = "x-kita-locale-source";
export const LOCALE_NAMES: Record<Locale, string> = { he: "עברית", ar: "العربية", en: "English", ru: "Русский" };

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);
export const dirOf = (l: Locale): "ltr" | "rtl" => (l === "en" || l === "ru" ? "ltr" : "rtl");
/** The "onward" arrow for a language: it points in the reading direction. */
export const arrowOf = (l: Locale) => (dirOf(l) === "ltr" ? "→" : "←");
/** Intl locales for numbers and dates (Arabic with Western digits, as the site shows them). */
export const NUMBER_LOCALE: Record<Locale, string> = { he: "he-IL", ar: "ar-u-nu-latn", en: "en-US", ru: "ru-RU" };
export const DATE_LOCALE: Record<Locale, string> = { he: "he-IL", ar: "ar-u-nu-latn", en: "en-GB", ru: "ru-RU" };

/** Splits "/ar/learn" into ["ar", "/learn"]; unprefixed paths are Hebrew. */
export function splitLocale(pathname: string): [Locale | null, string] {
  const m = /^\/(he|ar|en|ru)(?=\/|$)/.exec(pathname);
  if (!m) return [null, pathname];
  return [m[1] as Locale, pathname.slice(m[0].length) || "/"];
}

/** The URL of the same page in another language. */
export const localePath = (locale: Locale, path: string) =>
  locale === DEFAULT_LOCALE ? path : "/" + locale + (path === "/" ? "" : path);

export type Dict = Record<string, string>;
/** Hebrew source text is the key; untranslated strings fall back to Hebrew. */
export const translate = (dict: Dict, he: string) => dict[he] ?? he;

/**
 * Hebrew paths whose Arabic, English and Russian versions are fully translated. Only these get
 * hreflang links, language sitemaps and indexable /ar and /en URLs; other pages in another
 * language are served for readers but marked noindex, so search engines never see
 * half-Hebrew duplicates.
 */
export const TRANSLATED_PATHS: ReadonlySet<string> = new Set(["/", "/news", "/russian", "/tutors", "/stock-market-for-kids", "/stock-market-for-kids/charts"]);
export const isTranslated = (path: string) => TRANSLATED_PATHS.has(path);
export const OG_LOCALE: Record<Locale, string> = { he: "he_IL", ar: "ar_AR", en: "en_US", ru: "ru_RU" };

/**
 * Languages that lessons, sheets and guides can be written in besides Hebrew: Arabic for
 * Arabic-speaking students, Russian for Russian-speaking students and new immigrants (olim).
 * Content without a `lang` is Hebrew.
 */
export const CONTENT_LANGS = ["ar", "ru"] as const;
export type ContentLang = (typeof CONTENT_LANGS)[number];
export const isContentLang = (v: unknown): v is ContentLang =>
  typeof v === "string" && (CONTENT_LANGS as readonly string[]).includes(v);
/** The script each content language is written in (used to validate headings and detect titles). */
export const CONTENT_SCRIPT: Record<ContentLang, RegExp> = { ar: /[ء-ي]/, ru: /[А-Яа-яЁё]/ };
/** Writing direction of a piece of content: Hebrew and Arabic right-to-left, Russian left-to-right. */
export const dirOfLang = (lang: ContentLang | undefined): "ltr" | "rtl" => (lang === "ru" ? "ltr" : "rtl");

/**
 * `lang` and `dir` for the element that holds a lesson, sheet or guide. Direction otherwise
 * follows the site language, so a Russian lesson read on a Hebrew page must say it is LTR
 * (and an Arabic one on an English page that it is RTL). Hebrew content keeps the page's direction.
 */
export const contentAttrs = (lang: ContentLang | undefined) =>
  lang ? { lang, dir: dirOfLang(lang) } : { lang: "he" as const, dir: undefined };

/** The content language of text written in Arabic or Cyrillic script with no Hebrew letters, else undefined. */
export const textLang = (s: string): ContentLang | undefined => {
  if (/[א-ת]/.test(s)) return undefined;
  return CONTENT_LANGS.find((l) => CONTENT_SCRIPT[l].test(s));
};
/** `lang` and `dir` for a guide card or snippet whose language is known only from its title. */
export const titleAttrs = (title: string) => {
  const lang = textLang(title);
  return lang ? { lang, dir: dirOfLang(lang) } : {};
};

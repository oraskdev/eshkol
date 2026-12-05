/** Site languages. Hebrew is the source language and lives at the unprefixed URLs. */
export const LOCALES = ["he", "ar", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "he";
export const LOCALE_COOKIE = "kita_locale";
export const LOCALE_HEADER = "x-kita-locale";
export const PATH_HEADER = "x-kita-path";
export const LOCALE_NAMES: Record<Locale, string> = { he: "עברית", ar: "العربية", en: "English" };

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "en" ? "ltr" : "rtl");

/** Splits "/ar/learn" into ["ar", "/learn"]; unprefixed paths are Hebrew. */
export function splitLocale(pathname: string): [Locale | null, string] {
  const m = /^\/(he|ar|en)(?=\/|$)/.exec(pathname);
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
 * Hebrew paths whose Arabic and English versions are fully translated. Only these get
 * hreflang links, language sitemaps and indexable /ar and /en URLs; other pages in another
 * language are served for readers but marked noindex, so search engines never see
 * half-Hebrew duplicates.
 */
export const TRANSLATED_PATHS: ReadonlySet<string> = new Set(["/"]);
export const isTranslated = (path: string) => TRANSLATED_PATHS.has(path);
export const OG_LOCALE: Record<Locale, string> = { he: "he_IL", ar: "ar_AR", en: "en_US" };

/** "ar" for text written in Arabic script with no Hebrew letters (Arabic guides), else undefined. */
export const arabicText = (s: string): "ar" | undefined =>
  /[ء-ي]/.test(s) && !/[א-ת]/.test(s) ? "ar" : undefined;

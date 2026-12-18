import "server-only";
import { headers } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_HEADER, LOCALE_SOURCE_HEADER, PATH_HEADER, translate, type Dict, type Locale } from "./config";
import { contentLangOfPath } from "./content-frame";
import { ALL_AR, ALL_EN, ALL_RU, CHROME_AR, CHROME_EN, CHROME_RU } from "./dict";

export const CHROME: Record<Locale, Dict> = { he: {}, ar: CHROME_AR, en: CHROME_EN, ru: CHROME_RU };
const ALL: Record<Locale, Dict> = { he: {}, ar: ALL_AR, en: ALL_EN, ru: ALL_RU };

/**
 * The language of the page frame and whether it comes from the content itself.
 * On the canonical, unprefixed URL of an Arabic or Russian lesson or worksheet the
 * frame follows the content's language, not the reader's saved choice, so search
 * engines and readers see one consistent Arabic or Russian page. A language
 * prefix (/en/learn/...) still chooses the frame explicitly.
 */
export async function getFrame(): Promise<{ locale: Locale; native: boolean }> {
  const h = await headers();
  if (h.get(LOCALE_SOURCE_HEADER) !== "prefix") {
    const lang = contentLangOfPath(h.get(PATH_HEADER) ?? "/");
    if (lang) return { locale: lang, native: true };
  }
  const v = h.get(LOCALE_HEADER);
  return { locale: isLocale(v) ? v : DEFAULT_LOCALE, native: false };
}
export async function getLocale(): Promise<Locale> {
  return (await getFrame()).locale;
}
/** The Hebrew path of the current page (the proxy strips the language prefix). */
export async function getPath(): Promise<string> {
  const p = (await headers()).get(PATH_HEADER);
  return p && p.startsWith("/") ? p : "/";
}
export async function getT() {
  const locale = await getLocale();
  const dict = ALL[locale];
  return Object.assign((he: string) => translate(dict, he), { locale });
}

/** A translator for a fixed language, e.g. Arabic or Russian labels around a lesson in that language. */
export function translatorFor(locale: Locale) {
  const dict = ALL[locale];
  return Object.assign((he: string) => translate(dict, he), { locale });
}

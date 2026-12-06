import "server-only";
import { headers } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_HEADER, PATH_HEADER, translate, type Dict, type Locale } from "./config";
import { ALL_AR, ALL_EN, ALL_RU, CHROME_AR, CHROME_EN, CHROME_RU } from "./dict";

export const CHROME: Record<Locale, Dict> = { he: {}, ar: CHROME_AR, en: CHROME_EN, ru: CHROME_RU };
const ALL: Record<Locale, Dict> = { he: {}, ar: ALL_AR, en: ALL_EN, ru: ALL_RU };

export async function getLocale(): Promise<Locale> {
  const v = (await headers()).get(LOCALE_HEADER);
  return isLocale(v) ? v : DEFAULT_LOCALE;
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

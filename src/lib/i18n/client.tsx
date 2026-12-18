"use client";
import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, localePath, splitLocale, translate, type Dict, type Locale } from "./config";

const Ctx = createContext<{ locale: Locale; dict: Dict; native: boolean }>({ locale: DEFAULT_LOCALE, dict: {}, native: false });
/** `native`: the frame language comes from the page's content (an Arabic or Russian lesson), not the reader's choice. */
export function LocaleProvider({ locale, dict, native = false, children }: { locale: Locale; dict: Dict; native?: boolean; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, dict, native }}>{children}</Ctx.Provider>;
}
/**
 * Site links from the frame. Unprefixed links normally keep the reader's saved language;
 * on an Arabic or Russian lesson nothing is saved, so links carry the frame's language prefix.
 */
export function useSiteHref() {
  const { locale, native } = useContext(Ctx);
  return (path: string) => (native ? localePath(locale, path) : path);
}
/** True when the frame language comes from the page's own content. */
export const useNativeFrame = () => useContext(Ctx).native;
export const useLocale = () => useContext(Ctx).locale;
export function useT() {
  const { dict } = useContext(Ctx);
  return (he: string) => translate(dict, he);
}
/** usePathname() returns the browser path; this drops the language prefix. */
export const stripLocale = (path: string) => splitLocale(path)[1];

"use client";
import { createContext, useContext } from "react";
import { DEFAULT_LOCALE, splitLocale, translate, type Dict, type Locale } from "./config";

const Ctx = createContext<{ locale: Locale; dict: Dict }>({ locale: DEFAULT_LOCALE, dict: {} });
export function LocaleProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, dict }}>{children}</Ctx.Provider>;
}
export const useLocale = () => useContext(Ctx).locale;
export function useT() {
  const { dict } = useContext(Ctx);
  return (he: string) => translate(dict, he);
}
/** usePathname() returns the browser path; this drops the language prefix. */
export const stripLocale = (path: string) => splitLocale(path)[1];

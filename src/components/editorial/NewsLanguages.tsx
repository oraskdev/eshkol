import { LOCALES, LOCALE_NAMES, localePath, type Locale } from "@/lib/i18n/config";

export function NewsLanguages({path, locale}:{path:string;locale:Locale}) {
  return <nav className="learn-buttons" aria-label={LOCALE_NAMES[locale]}>
    {LOCALES.map(l=><a key={l} href={localePath(l,path)} hrefLang={l} lang={l}
      aria-current={l===locale ? "page":undefined}>{LOCALE_NAMES[l]}</a>)}
  </nav>;
}

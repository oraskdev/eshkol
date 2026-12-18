import "server-only";
import type { Metadata } from "next";
import { SITE } from "@/lib/public-site";
import { isTranslated, localePath, OG_LOCALE, type Locale } from "./config";
import { getT } from "./server";

/** Page metadata in the reader's language, with the language URL as canonical when translated. */
export async function localizedMetadata(path: string, build: (t: ((s: string) => string) & { locale: Locale }) => Metadata): Promise<Metadata> {
  const t = await getT();
  const meta = build(t);
  if (t.locale === "he" || !isTranslated(path)) return meta;
  const url = SITE + localePath(t.locale, path);
  return {
    ...meta,
    // hreflang links come from the root layout for every translated path.
    alternates: { canonical: url },
    openGraph: { ...meta.openGraph, url, locale: OG_LOCALE[t.locale] },
  };
}

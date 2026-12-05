import "server-only";
import type { Metadata } from "next";
import { SITE } from "@/lib/public-site";
import { isTranslated, LOCALES, localePath, OG_LOCALE } from "./config";
import { getT } from "./server";

/** Page metadata in the reader's language, with the language URL as canonical when translated. */
export async function localizedMetadata(path: string, build: (t: (s: string) => string) => Metadata): Promise<Metadata> {
  const t = await getT();
  const meta = build(t);
  if (t.locale === "he" || !isTranslated(path)) return meta;
  const url = SITE + localePath(t.locale, path);
  return {
    ...meta,
    alternates: {
      canonical: url,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, SITE + localePath(l, path)]), ["x-default", SITE + path]]),
    },
    openGraph: { ...meta.openGraph, url, locale: OG_LOCALE[t.locale] },
  };
}

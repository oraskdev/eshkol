import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { categories, type Category, type Section } from "./categories";
import type { Locale } from "@/lib/i18n/config";
export type Channel = "magazine" | "news";
export const channelName = {
  magazine: "מגזין הלמידה",
  news: "חדשות החינוך והלמידה",
};
export const getPublication = cache(async (channel: Channel, slug: string) =>
  prisma.publication.findFirst({
    where: {
      channel,
      slug,
      status: "PUBLISHED",
      publishedAt: { lte: new Date() },
    },
  }),
);
export async function publicationAction(key: string) {
  const match = /^(magazine|news)-([a-z0-9-]{1,68})$/.exec(key);
  return match ? getPublication(match[1] as Channel, match[2]) : null;
}
export function categoryName(category: string) {
  return categories[category as Category]?.[0] || "טכנולוגיה בחינוך";
}
export const sectionsOf = (data: unknown) =>
  Array.isArray(data)
    ? data.filter(
        (s): s is Section =>
          typeof s?.heading === "string" && typeof s?.text === "string",
      )
    : [];
export const evidenceOf = (data: unknown) =>
  Array.isArray(data)
    ? data.filter(
        (s): s is { url: string; published: string; retrieved: string } =>
          typeof s?.url === "string" && s.url.startsWith("https://"),
      )
    : [];
/** Intl locale tags for dates; Arabic keeps Latin digits like the rest of the site. */
export const DATE_LOCALE: Record<Locale, string> = { he: "he-IL", ar: "ar-u-nu-latn", en: "en-GB" };
export const publicDate = (d: Date, locale: Locale = "he") =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale], {
    dateStyle: "long",
    timeZone: "Asia/Jerusalem",
  }).format(d);

import { prisma } from "../db";
import { publicationVariants } from "../editorial/news-editions";
import { LOCALES } from "../i18n/config";
import { dailyNewsTarget, newsDay } from "./news-day";

export async function newsEditionReport(now: Date) {
  const day = newsDay(now);
  // The publication slug is unique. Read just today's publicly visible originals
  // and apply the same correction check as the sitemap before counting copies.
  const rows = await prisma.publication.findMany({
    where: { ...day, publishedAt: { ...day.publishedAt, lte: now } },
    select: { channel: true, slug: true, title: true, intro: true, sections: true },
    orderBy: { slug: "asc" },
  });
  const counts = { he: 0, ar: 0, en: 0, ru: 0 };
  const gaps = rows.flatMap(row => {
    const copies = publicationVariants(row);
    for (const { language } of copies) counts[language]++;
    const missing = LOCALES.filter(locale => !copies.some(c => c.language === locale));
    return missing.length ? [{ slug: row.slug, title: row.title, missing }] : [];
  });
  return {
    complete: rows.length - gaps.length,
    gaps,
    languages: LOCALES.map(locale => ({
      locale,
      count: counts[locale],
      remaining: Math.max(0, dailyNewsTarget - counts[locale]),
    })),
  };
}

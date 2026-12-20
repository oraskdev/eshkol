import { prisma } from "../db";
import { israelDate } from "../dates";
import { publicationVariants } from "../editorial/news-editions";
import { LOCALES } from "../i18n/config";
import { dailyNewsTarget, publicationPace, publicationWindow } from "./news-day";

type Publication = Parameters<typeof publicationVariants>[0];

function editionsForDay(date: string, rows: Publication[]) {
  const counts = { he: 0, ar: 0, en: 0, ru: 0 };
  const gaps = rows.flatMap(row => {
    const copies = publicationVariants(row);
    for (const { language } of copies) counts[language]++;
    const missing = LOCALES.filter(locale => !copies.some(c => c.language === locale));
    return missing.length ? [{ slug: row.slug, title: row.title, missing }] : [];
  });
  return {
    date,
    published: rows.length,
    complete: rows.length - gaps.length,
    gaps,
    missingCopies: gaps.reduce((total, row) => total + row.missing.length, 0),
    languages: LOCALES.map(locale => ({
      locale,
      count: counts[locale],
      remaining: Math.max(0, dailyNewsTarget - counts[locale]),
    })),
  };
}

export async function newsEditionReport(now: Date) {
  // Recheck against the current text, including corrections made after midnight.
  const rows = await prisma.publication.findMany({
    where: publicationWindow(now),
    select: { channel: true, slug: true, title: true, intro: true, sections: true, publishedAt: true },
    orderBy: { slug: "asc" },
  });
  const byDate = new Map<string, Publication[]>();
  for (const row of rows) {
    if (!row.publishedAt) continue;
    const date = israelDate(row.publishedAt).toISOString().slice(0, 10);
    const group = byDate.get(date) ?? [];
    group.push(row);
    byDate.set(date, group);
  }
  const pace = publicationPace(now, rows);
  const daily = ({ date }: { date: string }) => editionsForDay(date, byDate.get(date) ?? []);
  const previous = pace.completed.map(daily);
  return {
    ...daily(pace.today),
    pace,
    previous,
    outstanding: previous.reduce((n, day) => n + day.missingCopies, 0),
  };
}

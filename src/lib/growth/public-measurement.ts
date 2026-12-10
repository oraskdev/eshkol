import "server-only";
import { allPublicPaths } from "@/lib/public-site";
import { gradeSubjectPages } from "@/lib/learning/grade-subjects";
import { editorialPublic } from "@/lib/learning/editorial-supplement";
import { prisma } from "@/lib/db";
import { isTranslated, localePath, LOCALES, splitLocale, TRANSLATED_PATHS } from "@/lib/i18n/config";

let catalogue: ReturnType<typeof editorialPublic> | undefined;
let contentPaths = new Set<string>();
function measuredContentPaths() {
  const current = editorialPublic();
  if (catalogue !== current) {
    contentPaths = new Set([...allPublicPaths(), ...gradeSubjectPages().map(page => page.path)]);
    catalogue = current;
  }
  return contentPaths;
}

/** Public URLs eligible for reports, including previously collected page views. */
export async function publishedMeasurementPaths() {
  const articles = await prisma.publication.findMany({
    where: { channel: { in: ["news", "magazine"] }, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { channel: true, slug: true },
  });
  const translations = LOCALES.flatMap(locale => Array.from(TRANSLATED_PATHS, path => localePath(locale, path)));
  return [...new Set([...measuredContentPaths(), ...translations, ...articles.map(a => "/" + a.channel + "/" + a.slug)])];
}

export async function measuredPublicPath(input: unknown): Promise<string | null> {
  if (typeof input !== "string" || input.length > 139) return null;
  const [locale, path] = splitLocale(input);
  if (locale === "he" || path.length > 135) return null;
  if (measuredContentPaths().has(path)) {
    return locale && isTranslated(path) ? localePath(locale, path) : path;
  }
  const match = /^\/(news|magazine)\/([a-z0-9-]{1,80})$/.exec(path);
  if (!match) return null;
  const published = await prisma.publication.findFirst({
    where: { channel: match[1], slug: match[2], status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { slug: true },
  });
  return published ? path : null;
}

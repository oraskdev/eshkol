import "server-only";
import { allPublicPaths } from "@/lib/public-site";
import { prisma } from "@/lib/db";

export async function isMeasuredPublicPath(path: unknown) {
  if (typeof path !== "string" || path.length > 135) return false;
  if (allPublicPaths().includes(path)) return true;
  const match = /^\/(news|magazine)\/([a-z0-9-]{1,80})$/.exec(path);
  if (!match) return false;
  const published = await prisma.publication.findFirst({
    where: { channel: match[1], slug: match[2], status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { slug: true },
  });
  return Boolean(published);
}

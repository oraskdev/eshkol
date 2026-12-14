import art from "../../../content/news/art/versions.json";
import { prisma } from "@/lib/db";
import { SITE } from "@/lib/public-site";
const coverVersions: Readonly<Record<string, string>> = art;

// Google Discover/News want large images in several ratios; card is for list thumbnails.
export const IMAGE_RATIOS = {
  wide: [1200, 675],
  standard: [1200, 900],
  square: [1200, 1200],
  card: [640, 360],
} as const;
export type ImageRatio = keyof typeof IMAGE_RATIOS;
// Must match WATERMARK_REVISION in scripts/editorial/render-image.mjs; a bump re-crops with the logo.
export const WATERMARK_REVISION = "w1";

export function coverVersion(slug: string) {
  return Object.hasOwn(coverVersions, slug) ? coverVersions[slug] : null;
}

export function storyImage(slug: string, ratio: ImageRatio, version?: string | null) {
  return "/media/editorial/" + encodeURIComponent(slug) + "/" + ratio + ".webp?v=" + (version ? version + "-" + WATERMARK_REVISION : coverVersion(slug) ?? "cover");
}

export async function imageVersions(slugs: string[]) {
  if (!slugs.length) return new Map<string, string>();
  const rows = await prisma.editorialImage.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, version: true },
  });
  return new Map(rows.map((r) => [r.slug, r.version]));
}

export async function storyImages(slug: string) {
  const row = await prisma.editorialImage.findUnique({ where: { slug }, select: { version: true } });
  const v = row?.version ?? null;
  return {
    illustrated: !!v,
    wide: storyImage(slug, "wide", v),
    schema: (["wide", "standard", "square"] as const).map((r) => SITE + storyImage(slug, r, v)),
  };
}

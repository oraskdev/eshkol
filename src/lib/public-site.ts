import { categories } from "./editorial/categories";
import type { Metadata } from "next";
import { resources, centers } from "./learning/catalog";
import { guides, guidePath, coverPath } from "./activity-guides";

export const SITE = "https://kitaalef.com";
export const SALES = "Sales@kitaalef.com";
export const OPERATOR = "כיתה אלף קום";
export const PUBLIC_PATHS = [
  "/",
  "/magazine",
  "/news",
  "/news/editorial",
  ...Object.keys(categories).map((c) => "/magazine/category/" + c),
  "/custom-apps",
  ...Object.keys(centers).map((s) => "/" + s),
  ...resources.map((r) => "/learn/" + r.slug),
  "/about",
  "/class-committee-ideas",
  "/accessibility",
  "/cookies",
  ...guides.map(guidePath),
];

export const COVER_PATHS = guides.map(coverPath);

export function publicMetadata(
  path: (typeof PUBLIC_PATHS)[number],
  title: string,
  description: string,
  shareImage?: { url: string; width: number; height: number; alt: string },
): Metadata {
  const url = new URL(path, SITE).href;
  const image = shareImage ?? {
    url: SITE + "/class-studio.webp",
    width: 1200,
    height: 800,
    alt: "מחברת יצירה עם טיל מנייר וקולאז׳ מוזיקלי",
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      title,
      description,
      url,
      siteName: "KitaAlef",
      locale: "he_IL",
      type:
        (path.startsWith("/magazine/") &&
          !path.startsWith("/magazine/category/")) ||
        (path.startsWith("/news/") && path !== "/news/editorial")
          ? "article"
          : "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

export function publicBrowsingPath(path: string) {
  return (
    PUBLIC_PATHS.includes(path) ||
    /^\/(magazine|news)\/[a-z0-9-]{1,68}$/.test(path)
  );
}

import type { Metadata } from "next";
import { guides, guidePath, coverPath } from "./activity-guides";

export const SITE = "https://kitaalef.com";
export const SALES = "Sales@kitaalef.com";
export const OPERATOR = "כיתה אלף קום";
export const PUBLIC_PATHS = ["/", "/about", "/class-committee-ideas", "/accessibility", "/cookies", ...guides.map(guidePath)];

export const COVER_PATHS = guides.map(coverPath);

export function publicMetadata(path: (typeof PUBLIC_PATHS)[number], title: string, description: string, shareImage?: { url: string; width: number; height: number; alt: string }): Metadata {
  const url = new URL(path, SITE).href;
  const image = shareImage ?? { url: SITE + "/class-studio.webp", width: 1200, height: 800, alt: "מחברת יצירה עם טיל מנייר וקולאז׳ מוזיקלי" };
  return {
    title: { absolute: title }, description, alternates: { canonical: url }, robots: { index: true, follow: true },
    openGraph: { title, description, url, siteName: "KitaAlef", locale: "he_IL", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

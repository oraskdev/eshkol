import type { Metadata } from "next";

export const SITE = "https://kitaalef.com";
export const SALES = "Sales@kitaalef.com";
export const PUBLIC_PATHS = ["/", "/about", "/class-committee-ideas"] as const;

export function publicMetadata(path: (typeof PUBLIC_PATHS)[number], title: string, description: string): Metadata {
  const url = new URL(path, SITE).href;
  const image = { url: SITE + "/class-adventure.webp", width: 1200, height: 800, alt: "טיל מנייר ממריא מתוך מחברת פתוחה" };
  return {
    title: { absolute: title }, description, alternates: { canonical: url }, robots: { index: true, follow: true },
    openGraph: { title, description, url, siteName: "KitaAlef", locale: "he_IL", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

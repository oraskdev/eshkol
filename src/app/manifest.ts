import type { MetadataRoute } from "next";
import { getBrand } from "@/lib/classroom";

export const dynamic = "force-dynamic";

/** Built from the admin-configurable branding. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const b = await getBrand();
  return {
    name: b.appNameHe,
    short_name: b.appNameHe,
    description: b.slogan,
    lang: "he",
    dir: "rtl",
    start_url: "/world",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#3a157a",
    theme_color: "#6525d3",
    categories: ["education", "kids", "games"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

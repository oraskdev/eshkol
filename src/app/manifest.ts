import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KitaAlef",
    short_name: "KitaAlef",
    description: "המרחב הפרטי של הכיתה שלכם",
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

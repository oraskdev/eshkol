import type { MetadataRoute } from "next";
import { COVER_PATHS, PUBLIC_PATHS, SITE } from "@/lib/public-site";

export default function robots(): MetadataRoute.Robots {
  const allow = [
    ...PUBLIC_PATHS.flatMap((p) => [p + "$", p + "?"]),
    "/magazine/",
    "/news/",
    "/rss/",
    "/sitemaps/",
    "/editorial/",
    "/_next/static/",
    "/icons/",
    "/icon.svg",
    "/favicon.ico",
    "/favicon.png",
    "/learning-studio.webp",
    "/class-adventure.webp",
    "/class-studio.webp",
    "/class-medal.webp",
    "/kita-prism.webp",
    "/class-islands.webp",
    ...COVER_PATHS,
    "/sitemap.xml",
    "/llms.txt",
    "/e1dc61d3a8225f2e3016075ddbeb705f.txt",
  ];
  return {
    rules: [
      { userAgent: "*", disallow: "/", allow },
      {
        userAgent: [
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "PerplexityBot",
          "Googlebot",
          "bingbot",
        ],
        disallow: "/",
        allow,
      },
    ],
    sitemap: SITE + "/sitemap.xml",
  };
}

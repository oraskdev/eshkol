import type { MetadataRoute } from "next";
import { COVER_PATHS, allPublicPaths, SITE } from "@/lib/public-site";

export default function robots(): MetadataRoute.Robots {
  const allow = [
    ...allPublicPaths()
      .filter((p) => !p.startsWith("/learn/") && !p.startsWith("/worksheets/"))
      .flatMap((p) => [p + "$", p + "?"]),
    "/learn/",
    "/worksheets/",
    "/magazine/",
    "/news/",
    "/rss/",
    "/sitemaps/",
    "/editorial/",
    "/media/editorial/",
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

export const dynamic = "force-dynamic";

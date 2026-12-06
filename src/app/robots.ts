import type { MetadataRoute } from "next";
import { COVER_PATHS, allPublicPaths, SITE } from "@/lib/public-site";
import { LOCALE_PREFIXES } from "@/lib/i18n/config";

export default function robots(): MetadataRoute.Robots {
  const pages = allPublicPaths().filter(
    (p) => !p.startsWith("/learn/") && !p.startsWith("/worksheets/"),
  );
  const prefixes = ["/learn/", "/worksheets/", "/magazine/", "/news/"];
  // /ar, /en and /ru serve the same public pages; untranslated ones carry noindex, which
  // crawlers can only see if the page is not blocked.
  const localized = LOCALE_PREFIXES.flatMap((l) => [
    l + "$",
    l + "?",
    ...pages.filter((p) => p !== "/").flatMap((p) => [l + p + "$", l + p + "?"]),
    ...prefixes.map((p) => l + p),
  ]);
  const allow = [
    ...localized,
    ...pages.flatMap((p) => [p + "$", p + "?"]),
    ...prefixes,
    // Watermarked first-page previews shown on lesson and worksheet pages (image search).
    "/api/learning/preview/",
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

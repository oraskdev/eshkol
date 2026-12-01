import type { MetadataRoute } from "next";
import { COVER_PATHS, PUBLIC_PATHS, SITE } from "@/lib/public-site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/", allow: [...PUBLIC_PATHS.map((p) => p + "$"), "/_next/static/", "/class-adventure.webp", "/class-studio.webp", "/class-medal.webp", ...COVER_PATHS, "/sitemap.xml", "/favicon.ico", "/icon.svg"] },
    sitemap: SITE + "/sitemap.xml",
  };
}

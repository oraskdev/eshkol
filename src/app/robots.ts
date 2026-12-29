import type { MetadataRoute } from "next";
import { SITE } from "@/lib/public-site";
import { LOCALE_PREFIXES } from "@/lib/i18n/config";

// Private, signed-in and utility areas. Everything else is public and crawlable.
// Each is matched as "/x" exactly, "/x/..." or "/x?..." so that /parent never blocks /parents
// and /teacher never blocks /teachers.
const PRIVATE = [
  "/admin",
  "/dashboard",
  "/teacher",
  "/parent",
  "/login",
  "/join",
  "/forgot",
  "/reset",
  "/invite",
  "/onboarding",
  "/learning-account",
  "/offline",
  "/tour",
  "/world",
];

function forms(path: string) {
  return [path + "$", path + "/", path + "?"];
}

export default function robots(): MetadataRoute.Robots {
  const prefixes = ["", ...LOCALE_PREFIXES];
  const disallow = prefixes.flatMap((l) => PRIVATE.flatMap((p) => forms(l + p)));
  disallow.push("/api/", "/media/");
  // Crawlers must be able to read the noindex header on watermarked previews.
  // Published newsroom images remain eligible for image search.
  const allow = ["/", "/api/learning/preview/", "/media/editorial/"];
  return {
    rules: [{ userAgent: "*", allow, disallow }],
    sitemap: SITE + "/sitemap.xml",
  };
}

export const dynamic = "force-dynamic";

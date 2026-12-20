import { catalogFilters } from "./src/lib/seo/catalog-filters";
import type { NextConfig } from "next";
import { COVER_PATHS, PUBLIC_PATHS } from "./src/lib/public-site";
import { LOCALE_PREFIXES, TRANSLATED_PATHS } from "./src/lib/i18n/config";

import editions from "./content/news/editions.json";

// Only exact reviewed editions override the locale noindex rule. The
// publishing gate and original digest still determine whether a URL exists.
const newsPaths = Object.keys(editions)
  .filter(slug => /^[a-z0-9-]{1,120}$/.test(slug))
  .map(slug => "/news/" + slug);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["sharp","pdfkit","@hyzyla/pdfium"],
  outputFileTracingIncludes: { "/api/learning/preview/*": ["./assets/learning/*","./assets/coloring/*.svg","./public/icons/icon-192.png","./public/icons/print-mark.png","./node_modules/pdfkit/js/data/*","./node_modules/@hyzyla/pdfium/dist/pdfium.wasm"], "/api/learning/file": ["./assets/learning/*","./assets/coloring/*.svg","./public/icons/icon-192.png","./public/icons/print-mark.png","./node_modules/pdfkit/js/data/*"] },
  // Uploads: photos (6 MB) and the intro video (up to 25 MB).
  // Render builders expose ~48 cores; one page-data worker per core loads the content JSON
  // in each worker and exceeded the 8 GiB build memory. Cap the build workers.
  experimental: { serverActions: { bodySizeLimit: "30mb" }, proxyClientMaxBodySize: "30mb", cpus: 4 },
  async redirects(){
    return Object.entries({"/generators":"/tools","/ai-help":"/ai-helper","/calendar/schools":"/calendars#schools","/calendar/universities":"/calendars#universities","/saved":"/dashboard#saved","/shared-with-me":"/dashboard#received","/downloads":"/dashboard#downloads","/settings":"/dashboard#account"}).map(([source,destination])=>({source,destination,permanent:false}));
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...[...PUBLIC_PATHS.filter(path => !/^\/(?:learn|worksheets|coloring)\/[^/]+$/.test(path) && !path.startsWith("/worksheets/grades/")), "/worksheets/grades/:grade", "/worksheets/grades/:grade/:subject", "/coloring/:slug", "/learn/:slug", "/api/learning/preview/:item", "/worksheets/:slug", "/magazine/:slug","/news/:slug","/editorial/:asset","/coloring-thumbs/:asset","/sitemaps/:map","/rss/:feed", "/sitemap.xml", "/robots.txt", "/class-adventure.webp", "/class-studio.webp", "/class-medal.webp", "/kita-prism.webp", "/learning-studio.webp", "/class-islands.webp", "/llms.txt", "/icon.svg", "/icons/:asset*", "/favicon.ico", "/favicon.png", ...COVER_PATHS].map((source) => ({
        source, headers: [{ key: "X-Robots-Tag", value: "index, follow, max-image-preview:large" }],
      })),
      // Arabic, English and Russian: untranslated pages stay out of the index but pass links on;
      // fully translated pages (hreflang alternates in languages.xml) are indexable.
      ...LOCALE_PREFIXES.flatMap((l) => [
        { source: l + "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
        ...[...TRANSLATED_PATHS, ...newsPaths].map((p) => ({
          source: l + (p === "/" ? "" : p),
          headers: [{ key: "X-Robots-Tag", value: "index, follow, max-image-preview:large" }],
        })),
      ]),
      // Filtered archives point to the clean catalog and stay out of search.
      ...Object.entries(catalogFilters).flatMap(([path, keys]) =>
        (path === "/news" ? ["", ...LOCALE_PREFIXES] : [""]).flatMap(prefix =>
          keys.map(key => ({
            source: prefix + path,
            has: [{ type: "query" as const, key }],
            headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
          })),
        ),
      ),
      // This route validates a published row and serves only watermark crops.
      { source: "/media/editorial/:slug/:file", headers: [
        { key: "X-Robots-Tag", value: "index, follow, max-image-preview:large" },
      ] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      // Operational and personal data: never stored by browsers or shared caches.
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }] },
      { source: "/admin", headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }] },
    ];
  },
};

export default nextConfig;

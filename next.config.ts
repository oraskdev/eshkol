import type { NextConfig } from "next";
import { COVER_PATHS, PUBLIC_PATHS } from "./src/lib/public-site";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["sharp"],
  // Uploads: photos (6 MB) and the intro video (up to 25 MB).
  experimental: { serverActions: { bodySizeLimit: "30mb" }, proxyClientMaxBodySize: "30mb" },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...[...PUBLIC_PATHS, "/sitemap.xml", "/robots.txt", "/class-adventure.webp", "/class-studio.webp", "/class-medal.webp", "/kita-prism.webp", "/class-islands.webp", "/llms.txt", "/icon.svg", "/icons/:asset*", "/favicon.ico", "/favicon.png", ...COVER_PATHS].map((source) => ({
        source, headers: [{ key: "X-Robots-Tag", value: "index, follow" }],
      })),
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;

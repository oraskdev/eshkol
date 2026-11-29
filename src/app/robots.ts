import type { MetadataRoute } from "next";

/** Private product: ask every crawler to stay out entirely. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}

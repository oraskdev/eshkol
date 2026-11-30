import type { MetadataRoute } from "next";
import { PUBLIC_PATHS, SITE } from "@/lib/public-site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PATHS.map((path) => ({ url: new URL(path, SITE).href }));
}

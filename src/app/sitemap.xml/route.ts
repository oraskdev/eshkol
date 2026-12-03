import { maps, respondXML } from "@/lib/editorial/feeds";
import { SITE } from "@/lib/public-site";
export function GET() {
  return respondXML(
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      maps
        .map(
          (m) =>
            "<sitemap><loc>" + SITE + "/sitemaps/" + m + ".xml</loc></sitemap>",
        )
        .join("") +
      "</sitemapindex>",
  );
}

import { prisma } from "@/lib/db";
import { respondXML, xml } from "@/lib/editorial/feeds";
import { SITE } from "@/lib/public-site";
import { imageVersions, storyImage } from "@/lib/editorial/images";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ feed: string }> },
) {
  const { feed } = await params;
  if (!["news.xml", "magazine.xml"].includes(feed))
    return new Response(null, { status: 404 });
  const channel = feed.split(".")[0],
    rows = await prisma.publication.findMany({
      where: { channel, status: "PUBLISHED", publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
      take: 30,
    }),
    versions = await imageVersions(rows.map((r) => r.slug));
  return respondXML(
    '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>KitaAlef · ' +
      (channel === "news" ? "חדשות" : "מגזין") +
      "</title><link>" +
      SITE +
      "/" +
      channel +
      "</link><language>he</language><description>פרסומים אחרונים</description>" +
      rows
        .map((r) => {
          const url = SITE + "/" + channel + "/" + r.slug;
          return (
            "<item><guid>" +
            url +
            "</guid><link>" +
            url +
            "</link><title>" +
            xml(r.title) +
            "</title><description>" +
            xml(r.intro) +
            "</description><pubDate>" +
            r.publishedAt!.toUTCString() +
            "</pubDate>" +
            '<media:content medium="image" type="image/webp" width="1200" height="675" url="' +
            xml(SITE + storyImage(r.slug, "wide", versions.get(r.slug))) +
            '"/></item>'
          );
        })
        .join("") +
      "</channel></rss>",
  );
}

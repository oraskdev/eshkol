import { prisma } from "@/lib/db";
import { respondXML, xml } from "@/lib/editorial/feeds";
import { SITE } from "@/lib/public-site";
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
    });
  return respondXML(
    '<rss version="2.0"><channel><title>KitaAlef · ' +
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
            "</pubDate></item>"
          );
        })
        .join("") +
      "</channel></rss>",
  );
}

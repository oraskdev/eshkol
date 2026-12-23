import { localePath, type Locale } from "@/lib/i18n/config";
import { newsCopy } from "@/lib/editorial/news-editions";
import { reviewedGuide } from "@/lib/editorial/guide-review";
import { prisma } from "@/lib/db";
import { respondXML, xml } from "@/lib/editorial/feeds";
import { SITE } from "@/lib/public-site";
import { imageVersions, storyImage } from "@/lib/editorial/images";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ feed: string }> },
) {
  const { feed } = await params;
  const match = /^news(?:-(ar|ru|en))?\.xml$/.exec(feed);
  if (!match && feed !== "magazine.xml")
    return new Response(null, { status: 404 });
  const locale = (match?.[1] ?? "he") as Locale;
  const channel = match ? "news" : "magazine",
    published = await prisma.publication.findMany({
      where: { channel, status: "PUBLISHED", publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
      take: 30,
    }),
    rows = published.flatMap(r=>{
      const item = newsCopy(r,locale);
      return item ? [reviewedGuide(item)] : [];
    }),
    versions = await imageVersions(rows.map((r) => r.slug));
  const name = channel === "magazine" ? "מגזין" : {he:"חדשות",en:"Education news",ru:"Новости образования",ar:"أخبار التعليم"}[locale];
  const archive = SITE + localePath(locale,"/"+channel);
  return respondXML(
    '<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>KitaAlef · ' +
      name + "</title><link>" + archive +
      "</link><language>" + locale + "</language><description>" + name + "</description>" +
      rows
        .map((r) => {
          const url = archive + "/" + r.slug;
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

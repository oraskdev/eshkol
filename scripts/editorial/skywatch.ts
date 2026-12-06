import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import robotsParser from "robots-parser";
import { announcePublication } from "./indexnow";

export const skyBranch = "nasa-skywatch",
  series = "https://science.nasa.gov/skywatching/whats-up/";
const host = new URL(series).origin,
  agent = "KitaAlef-Editorial",
  day = 86400000;
const route =
  /^https:\/\/science\.nasa\.gov\/solar-system\/skywatching\/skywatching-tips\/whats-up-([a-z]+)-(20\d{2})-skywatching-tips-from-nasa\/$/;
const showers: Record<string, string> = {
  Geminids: "הג׳מינידים",
  Perseids: "הפרסאידים",
  Leonids: "הלאונידים",
  Orionids: "האוריונידים",
  Lyrids: "הלירידים",
};
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
async function page(url: string) {
  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(14000),
    headers: {
      "User-Agent": agent + " (+https://kitaalef.com/news/editorial)",
    },
  });
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw Error("Publisher HTTP " + res.status);
  const reader = res.body!.getReader(),
    chunks = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 1750000) {
      await reader.cancel();
      throw Error("Publisher page exceeds size limit");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export function readSkyClaim(url: string, html: string, issued: Date) {
  const match = route.exec(url);
  if (!match || !html.includes('rel="canonical" href="' + url + '"'))
    return null;
  const dated = html.match(
    /<meta property="article:published_time" content="([^"]+)"/i,
  )?.[1];
  if (!dated || +new Date(dated) !== +issued) return null;
  const month = new Date(match[1] + " 1, " + match[2] + " UTC");
  if (!Number.isFinite(+month) || month.getUTCFullYear() !== Number(match[2]))
    return null;
  const short = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(month);
  for (const node of html.matchAll(
    /<li\b[^>]*>((?:(?!<li\b|<\/li>).){1,2400})<\/li>/gis,
  )) {
    const fact = node[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .trim();
    const words = new RegExp(
      "^" +
        short +
        "\\.?\\s+(\\d{1,2})[-–](\\d{1,2}):\\s+(?:The )?(Geminids|Perseids|Leonids|Orionids|Lyrids)(?: meteor shower)? peak(?:s)? overnight\\.",
      "i",
    ).exec(fact);
    if (!words) continue;
    const first = +words[1],
      last = +words[2],
      event = new Date(
        Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), first, 12),
      );
    if (
      first < 1 ||
      last !== first + 1 ||
      new Date(
        Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), last),
      ).getUTCMonth() !== month.getUTCMonth() ||
      +event < +issued ||
      +event - +issued > 40 * day
    )
      return null;
    const which = Object.keys(showers).find(
      (s) => s.toLowerCase() === words[3].toLowerCase(),
    )!;
    const when = new Intl.DateTimeFormat("he-IL", {
      month: "long",
      timeZone: "UTC",
    }).format(month);
    return {
      event: event.toISOString().slice(0, 10),
      which: showers[which],
      year: match[2],
      month: when,
      first,
      last,
      version: digest([url, dated, words[0]].join("|")),
      sourceHash: digest(html),
      claimHash: digest(words[0]),
    };
  }
  return null;
}
export async function verifiedSky(
  url: string,
  date: Date,
  checkIndex: boolean,
) {
  if (!route.test(url)) return null;
  const raw = await page(host + "/robots.txt");
  if (raw === null || !raw.includes("User-agent:"))
    throw Error("Publisher robots unavailable");
  const rules = robotsParser(host + "/robots.txt", raw);
  if (
    !rules.isAllowed(url, agent) ||
    (checkIndex && !rules.isAllowed(series, agent))
  )
    throw Error("Publisher policy unavailable");
  const html = await page(url);
  if (html === null) return null;
  const claim = readSkyClaim(url, html, date);
  if (!claim || !checkIndex) return claim;
  const index = await page(series);
  if (index === null || !index.includes(url))
    throw Error("Awaiting publisher series confirmation");
  return claim;
}
export async function publishSkyCandidate(db: PrismaClient, now: Date) {
  if (process.env.KITA_NEWS_AUTOPUBLISH === "off") return;
  const latest = await db.newsRecord.findMany({
    where: {
      source: skyBranch,
      status: "REVIEW_REQUIRED",
      eventAt: { gte: new Date(+now - 7 * day), lte: now },
    },
    orderBy: { eventAt: "desc" },
    take: 20,
  });
  for (const item of latest) {
    if (!route.test(item.url)) continue;
    const fact = await verifiedSky(item.url, item.eventAt, true);
    if (!fact) continue;
    const slug = "skywatch-" + fact.event;
    let announce = "";
    await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(648722)::text`;
      const pause = await tx.editorialSetting.findUnique({
        where: { key: "auto-publish" },
      });
      const prior = await tx.newsRecord.findUnique({
        where: { key: item.key },
      });
      if (
        pause?.enabled === false ||
        prior?.status !== "REVIEW_REQUIRED" ||
        (await tx.publication.findUnique({ where: { slug } }))
      )
        return;
      if (
        (await tx.publication.count({
          where: {
            channel: "news",
            publishedAt: { gte: new Date(+now - day) },
          },
        })) >= 2
      )
        return;
      const evidence = [
        {
          url: item.url,
          retrieved: now.toISOString(),
          published: item.eventAt.toISOString(),
          eventDate: fact.event,
          sourceHash: fact.sourceHash,
          claimHash: fact.claimHash,
          scope:
            "Monthly guide publication and peak-date line; no visibility prediction for Israel.",
        },
        {
          url: series,
          retrieved: now.toISOString(),
          published: item.eventAt.toISOString(),
          scope: "Publisher series lists the selected guide.",
        },
      ];
      await tx.publication.create({
        data: {
          slug,
          channel: "news",
          category: "enrichment",
          title:
            "נאס״א פרסמה מדריך שמיים ל" +
            fact.month +
            " " +
            fact.year +
            " ובו שיא מטר " +
            fact.which,
          intro: `במדריך החודשי מציינת נאס״א את הלילה שבין ${fact.first} ל־${fact.last} ב${fact.month} כשיא הצפוי של מטר ${fact.which}. המועד מאפשר לתרגל בכיתה הבחנה בין תחזית אסטרונומית לתצפית שנמדדה בפועל.`,
          sections: [
            {
              heading: "מה פורסם ומתי",
              text: `מדריך התצפיות מסדרת What’s Up הופיע באתר המדע של נאס״א ב־${new Intl.DateTimeFormat("he-IL", { dateStyle: "long", timeZone: "America/New_York" }).format(item.eventAt)}. בסעיף האירועים מופיעים שני תאריכים רצופים מפני שחלון השיא המתואר חוצה את חצות. תאריך פרסום המדריך ותאריך התופעה מסומנים בנפרד.`,
            },
            {
              heading: "רעיון לשיעור מדעים",
              text: "ציירו ציר זמן החוצה את חצות וסמנו עליו שתי נקודות דמיוניות בהפרש של עשרים דקות. הסבירו איך אירוע אחד יכול להימשך ברציפות גם כשהיום בלוח התחלף. בטבלה נפרדת כתבו מה המקור חוזה, ומה היה צריך למדוד כדי לדעת מה נראה ממקום מסוים.",
            },
            {
              heading: "מה אפשר ללמוד מן המקור",
              text: "תחזית של שיא הפעילות מתארת מועד משוער למטר. מספר המטאורים שצופה מסוים יראה תלוי גם בתנאי התצפית. לרישום כיתתי די בשעה, משך ותנאי שמיים כלליים. אין צורך לפרסם מיקום אישי.",
            },
          ],
          resource: "science-observation",
          origin: "מערכת KitaNews · עיבוד אוטומטי",
          status: "PUBLISHED",
          version: fact.version,
          publishedAt: now,
          evidence,
        },
      });
      await tx.newsRecord.update({
        where: { key: item.key },
        data: {
          status: "PUBLISHED",
          evidence,
          stages: [
            "FETCHED",
            "CLASSIFIED",
            "PRIMARY_SOURCE",
            "SERIES_CONFIRMED",
            "VALIDATED",
            "PUBLISHED",
          ],
        },
      });
      await tx.releaseEvidenceCheck.create({
        data: {
          slug,
          recordKey: item.key,
          source: skyBranch,
          releaseId: item.url,
          tag: fact.version,
          eventAt: item.eventAt,
          nextAt: new Date(+now + day),
        },
      });
      await tx.radarRun.updateMany({
        where: { slot: new Date(Math.floor(+now / 600000) * 600000) },
        data: { published: { increment: 1 } },
      });
      console.log("KitaNews published verified skywatch guide", slug);
      announce = slug;
    });
    if (announce) await announcePublication("news", announce);
  }
}

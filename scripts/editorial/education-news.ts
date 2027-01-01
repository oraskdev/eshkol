import { dailyNewsTarget, newsDay } from "../../src/lib/growth/news-day";
import { parseFeed } from "./discovery";
import { announceNewsEditions } from "./indexnow";
import { createHash } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import robotsParser from "robots-parser";
import notices from "../../content/news/education-notices.json";
import registry from "../../content/completion/source-checks.json";
const day = 86400000,
  agent = "KitaAlef-Editorial";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export const educationSource = (key: string) =>
  notices.some((n) => "notice-" + n.source === key);
type Notice = (typeof notices)[number];
// Explicitly reviewed first-party feeds only. Require the same strict
// canonical, headline, publication instant, paragraph hashes and RSS match.
const educationFeeds = new Set([
  "press-ucf-edu", "press-rochester-edu", "press-elon-edu",
  "press-hawaii-edu", "press-attheu-utah-edu",
  "press-news-colby-edu",
  "press-khanacademy-blog", "press-americanfolkloresociety-org", "press-hechingerreport-org",
  "press-news-exeter-ac-uk", "press-news-uwinnipeg-ca", "press-news-fullerton-edu",
  "press-blogs-loc-gov", "press-boisestate-edu", "press-news-ecu-edu",
  "press-news-uwf-edu", "press-societyforscience-org",
  "press-update-lib-berkeley-edu", "press-news-berkeley-edu",
  "press-news-clemson-edu", "press-showme-missouri-edu",
  "press-news-uga-edu", "press-today-usc-edu",
  "press-uwm-edu", "press-snexplores-org",
  "press-leedsunilibrary-wordpress-com", "press-yorku-ca",
  "press-blogs-library-duke-edu", "press-unc-edu", "press-uncg-edu", "press-source-washu-edu", "press-today-marquette-edu",
]);
function noticeFeed(key: string) {
  return registry.find(
    (r) =>
      r.key === key && (r.locality === "IL" || educationFeeds.has(r.key)),
  );
}
// The Library gives the publication day in two independent fields on the
// primary page. Its official RSS entry separately supplies the exact instant.
export function libraryPublicationDay(raw: string, issued: string) {
  const day = new Date(issued).toISOString().slice(0, 10);
  const meta = raw
    .match(/<meta\b[^>]+>/gi)
    ?.find((t) => attribute(t, "name") === "dc.date");
  const entry = raw.match(
    /<div\b[^>]*class=["']entry-meta["'][^>]*>([^]*?)<\/div>/i,
  )?.[1];
  const dates = entry?.match(/<time\b[^>]+>/gi);
  return (
    !!meta &&
    attribute(meta, "content") === day &&
    dates?.length === 1 &&
    attribute(dates[0], "datetime") === day
  );
}
export const plain = (s: string) =>
  s
    .replace(
      /<!--[^]*?-->|<script\b[^>]*>[^]*?<\/script>|<style\b[^>]*>[^]*?<\/style>/gi,
      " ",
    )
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;|\u00a0/g, " ")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#(\d{1,7});|&#x([a-f\d]{1,6});/gi, (entity, dec, hex) => {
      const cp = Number.parseInt(dec ?? hex, dec ? 10 : 16);
      return cp >= 32 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff)
        ? String.fromCodePoint(cp)
        : entity;
    })
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
export function attribute(node: string, key: string) {
  return new RegExp("(?:^|\\s)" + key + "\\s*=\\s*([\"'])(.*?)\\1", "i").exec(
    node,
  )?.[2];
}
export function urlIdentity(value: string | undefined) {
  if (!value || !URL.canParse(value)) return null;
  return new URL(value).href.replace(/%[0-9a-f]{2}/gi, (pair) =>
    pair.toUpperCase(),
  );
}

type Agenda = NonNullable<Notice["agenda"]>;
export function checkAgenda(agenda: Agenda, raw: string) {
  const canonical = raw
    .match(/<link\b[^>]+>/gi)
    ?.find((tag) => attribute(tag, "rel") === "canonical");
  if (
    !canonical ||
    urlIdentity(attribute(canonical, "href")) !== urlIdentity(agenda.url)
  )
    return false;
  const main = raw.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1];
  if (!main) return false;
  const visible = plain(main);
  if (
    ![agenda.venue, agenda.visibleDate, agenda.address].every((text) =>
      visible.includes(text),
    ) ||
    /האירוע (?:בוטל|נדחה)|הכנס (?:בוטל|נדחה)|تم إلغاء المؤتمر/.test(visible)
  )
    return false;
  const events = [];
  for (const script of raw.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/gi)) {
    if (attribute(script[1], "type") !== "application/ld+json") continue;
    try {
      const json = JSON.parse(script[2]);
      const list = Array.isArray(json) ? json : (json["@graph"] ?? [json]);
      if (Array.isArray(list))
        events.push(
          ...list.filter(
            (x) => x && x["@type"] === "Event" && x.url === agenda.url,
          ),
        );
    } catch {
      continue;
    }
  }
  if (events.length !== 1) return false;
  const event = events[0];
  return (
    event.name === agenda.name &&
    event.startDate === agenda.start &&
    event.endDate === agenda.end &&
    event.eventStatus === "https://schema.org/EventScheduled" &&
    event.location?.name === agenda.venue &&
    event.location?.address?.streetAddress === agenda.address
  );
}

// These newsrooms use a site title or a search label before the article.
// Require one article heading and a second matching publisher title.
function primaryTitle(n: Notice, raw: string, main: string) {
  const utah = n.source === "press-attheu-utah-edu";
  const teva = n.source === "press-teva-org-il";
  if (!utah && !teva)
    return plain(raw.match(/<h1\b[^>]*>([^]*?)<\/h1>/i)?.[1] ?? "");
  const headings = [...main.matchAll(/<h1\b([^>]*)>([^]*?)<\/h1>/gi)]
    .filter(h => !teva || attribute(h[1], "class") === "heading__big");
  if (headings.length !== 1) return "";
  const title = plain(headings[0][2]);
  const tags = raw.match(/<meta\b[^>]+>/gi)?.filter(t => attribute(t, "property") === "og:title");
  const suffix = utah ? " - @theU" : " | החברה להגנת הטבע";
  return tags?.length === 1 && plain(attribute(tags[0], "content") ?? "") === title + suffix ? title : "";
}

// Elon publishes local wall time without an offset. Compare it to the
// independently supplied RSS instant in North Carolina, never the server zone.
function elonPublication(n: Notice, raw: string, instant: number) {
  if (!Number.isFinite(instant) || instant % 1000 !== 0) return false;
  const zone = "America/New_York";
  const local = (time: number) => new Intl.DateTimeFormat("sv-SE", {
    timeZone: zone, dateStyle: "short", timeStyle: "medium", hourCycle: "h23",
  }).format(time);
  const stamp = local(instant);
  // Neither occurrence of the repeated hour uniquely identifies an instant.
  if ([-1, 1].some(h => local(instant + h * 3600000) === stamp)) return false;
  const tags = raw.match(/<meta\b[^>]+>/gi) ?? [];
  const value = (property: string) => {
    const matches = tags.filter(t => attribute(t, "property") === property);
    return matches.length === 1 ? attribute(matches[0], "content") : undefined;
  };
  const bylines = [...raw.matchAll(/<p\b([^>]*)>([^]*?)<\/p>/gi)]
    .filter(m => attribute(m[1], "class") === "header-byline--published-date");
  const date = new Intl.DateTimeFormat("en-US", { timeZone: zone, dateStyle: "long" }).format(instant);
  const prefix = "https://www.elon.edu/u/news/" + stamp.slice(0, 10).replaceAll("-", "/") + "/";
  return n.url.startsWith(prefix) && urlIdentity(value("og:url")) === urlIdentity(n.url) &&
    plain(value("og:title") ?? "") === n.sourceTitle &&
    value("og:article:published_time") === stamp &&
    bylines.length === 1 && plain(bylines[0][2]) === date;
}

function publisherInstant(n: Notice, raw: string, main: string) {
  if (n.source === "press-blogs-loc-gov") return libraryPublicationDay(raw, n.announcedAt);
  const instant = Date.parse(n.announcedAt);
  if (n.source === "press-elon-edu") return elonPublication(n, raw, instant);
  if (n.source === "press-attheu-utah-edu") {
    const times = main.match(/<time\b[^>]*>/gi);
    if (times?.length !== 1 || attribute(times[0], "class") !== "timeago") return false;
    const value = attribute(times[0], "datetime") ?? "";
    return /^\d{10}$/.test(value) && Number(value) * 1000 === instant;
  }
  if (n.source !== "press-hawaii-edu") return false;
  // The University publishes a linked Article and WebPage. Both must
  // describe this canonical and agree with the exact RSS instant.
  const nodes: Record<string, unknown>[] = [];
  for (const [, attrs, body] of raw.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/gi)) {
    if (attribute(attrs, "type") !== "application/ld+json") continue;
    try {
      const graph = JSON.parse(body)?.["@graph"];
      if (Array.isArray(graph)) nodes.push(...graph.filter(x => x && typeof x === "object"));
    } catch { return false; }
  }
  const articles = nodes.filter(x => x["@type"] === "Article");
  const pages = nodes.filter(x => x["@type"] === "WebPage");
  if (articles.length !== 1 || pages.length !== 1) return false;
  const [article] = articles, [page] = pages;
  const ref = article.mainEntityOfPage;
  return article["@id"] === n.url + "#article" && page.url === n.url &&
    page["@id"] === n.url + "#webpage" && !!ref && typeof ref === "object" &&
    "@id" in ref && ref["@id"] === page["@id"] &&
    typeof article.headline === "string" && plain(article.headline) === n.sourceTitle &&
    [article, page].every(x => typeof x.datePublished === "string" &&
      /(?:Z|[+-]\d\d:\d\d)$/.test(x.datePublished) && Date.parse(x.datePublished) === instant);
}

export function noticeVersion(
  n: Notice,
  raw: string,
  diagnostic?: (reason: string) => void,
) {
  function hold(reason: string) {
    diagnostic?.(reason);
    return null;
  }
  const canonical = raw
    .match(/<link\b[^>]+>/gi)
    ?.find((tag) => attribute(tag, "rel") === "canonical");
  const published = raw
    .match(/<meta\b[^>]+>/gi)
    ?.find((tag) => attribute(tag, "property") === "article:published_time");
  const main =
    raw.match(/<main\b[^>]*>([^]*?)<\/main>/i)?.[1] ??
    raw.match(/<article\b[^>]*>([^]*?)<\/article>/i)?.[1];
  if (!main) return hold("primary page lacks article markup");
  if (
    !canonical ||
    urlIdentity(attribute(canonical, "href")) !== urlIdentity(n.url)
  )
    return hold("canonical mismatch");
  if (
    (published && Date.parse(attribute(published, "content") ?? "") !==
        Date.parse(n.announcedAt)) ||
    ((!published || n.source === "press-elon-edu") && !publisherInstant(n, raw, main))
  )
    return hold("published timestamp mismatch");
  if (
    primaryTitle(n, raw, main) !== n.sourceTitle
  )
    return hold("headline mismatch");
  return verifyNoticeBody(n, main, hold);
}

function verifyNoticeBody(
  n: Notice,
  main: string,
  hold: (reason: string) => null,
) {
  for (const [i, marker] of n.markers.entries())
    if (!plain(main).includes(marker))
      return hold("factual marker " + (i + 1) + " differs");
  // Braude's patent story uses leaf divs for the article paragraphs in
  // both HTML and content:encoded. Require exactly the reviewed block type.
  const blocks = n.source === "press-w3-braude-ac-il" && n.slug === "braude-patent-application-headline"
    ? /<div\b[^>]*\sclass="n6owBd awi2gc"[^>]*>([^]*?)<\/div>/gi
    : /<p\b[^>]*>([^]*?)<\/p>/gi;
  const hashes = new Set(
    Array.from(main.matchAll(blocks), (p) =>
      digest(plain(p[1])),
    ),
  );
  for (const [i, hash] of n.verifiedParagraphHashes.entries())
    if (!hashes.has(hash))
      return hold("verified paragraph " + (i + 1) + " changed");
  if (
    /התערוכה (?:בוטלה|נדחתה)|אירוע הפתיחה (?:בוטל|נדחה)|הגלריה סגורה|האירוע מבוטל|module (?:has been|is) (?:withdrawn|removed|unavailable)|no longer (?:available|offered)/i.test(
      plain(main),
    )
  )
    return hold("publisher cancellation or postponement");
  return digest(
    JSON.stringify([
      n.verifiedParagraphHashes,
      n.url,
      n.sourceTitle,
      n.announcedAt,
      n.eventDate,
      n.markers,
    ]),
  );
}
// Some publishers explicitly syndicate their complete articles. Use the exact
// observed edition, never a feed summary or the presence of a link as proof.
export function syndicatedNoticeVersion(n: Notice, xml: string) {
  if (!n.verifiedFullSyndication || xml.length > 1500000) return null;
  const entries = parseFeed(xml).items.filter(
    (r: { link?: string }) => urlIdentity(r.link) === urlIdentity(n.url),
  );
  if (entries.length !== 1) return null;
  const post = entries[0],
    html = post["content:encoded"];
  if (
    typeof html !== "string" ||
    typeof post.title !== "string" ||
    plain(post.title) !== n.sourceTitle ||
    typeof post.pubDate !== "string" ||
    Date.parse(post.pubDate) !== Date.parse(n.announcedAt)
  )
    return null;
  return verifyNoticeBody(n, html, () => null);
}
async function retrieve(url: string) {
  const res = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15000),
    headers: {
      "User-Agent": agent + " (+https://kitaalef.com/news/editorial)",
    },
  });
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok || !res.body) {
    const { pathname } = new URL(url);
    const stage = pathname === "/robots.txt"
      ? "robots"
      : /\/feed\/?$/.test(pathname) ? "feed" : "page";
    throw Error(`Primary publisher unavailable (${stage}, HTTP ${res.status})`);
  }
  const r = res.body.getReader(),
    chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await r.read();
    if (done) break;
    size += value.length;
    if (size > 1500000) {
      await r.cancel();
      throw Error("Source exceeds size limit");
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
/** Access refusals that persist across retries: HTTP 401/403/451 or a robots.txt disallow. */
export function publisherRefusal(error: unknown) {
  if (!(error instanceof Error)) return false;
  return (
    error.message === "Publisher permissions require review" ||
    /^Primary publisher unavailable \((robots|feed|page), HTTP (401|403|451)\)$/.test(
      error.message,
    )
  );
}
export async function permittedPage(url: string) {
  const robotsUrl = new URL("/robots.txt", url).href;
  const rules = await retrieve(robotsUrl);
  if (
    rules !== null &&
    (/<html/i.test(rules) ||
      robotsParser(robotsUrl, rules).isAllowed(url, agent) === false)
  )
    throw Error("Publisher permissions require review");
  return retrieve(url);
}
// Supporting pages are selected during editorial review. Never follow a URL
// supplied by fetched HTML. Keep these checks on the correction path too.
export function supportingVersion(
  primary: string,
  source: NonNullable<Notice["supportingSource"]>,
  page: string,
) {
  const title = plain(page.match(/<title\b[^>]*>([^]*?)<\/title>/i)?.[1] ?? "");
  const canonical = page.match(/<link\b[^>]+>/gi)?.find(tag => attribute(tag, "rel") === "canonical");
  if (!title || title !== source.title || !source.paragraphHashes.length ||
      (canonical && urlIdentity(attribute(canonical, "href")) !== urlIdentity(source.url))) return null;
  const hashes = new Set(Array.from(page.matchAll(/<p\b[^>]*>([^]*?)<\/p>/gi), p => digest(plain(p[1]))));
  if (!source.paragraphHashes.every(hash => hashes.has(hash))) return null;
  return digest(JSON.stringify([primary, source.url, source.title, source.paragraphHashes]));
}

export async function checkNotice(url: string) {
  const notice = notices.find((n) => n.url === url);
  if (!notice) return null;
  const feed = noticeFeed(notice.source);
  if (!feed || new URL(feed.url).origin !== new URL(url).origin) return null;
  const raw = await permittedPage(url);
  if (!raw) {
    console.info("Education notice source", notice.slug, "article unavailable");
    return null;
  }
  let issue = "";
  let version = noticeVersion(notice, raw, (reason) => {
    issue = reason;
    console.info("Education notice source", notice.slug, reason);
  });
  const requireBoth = notice.source === "press-w3-braude-ac-il";
  if (version && requireBoth) {
    const xml = await permittedPage(feed.url);
    if (!xml || syndicatedNoticeVersion(notice, xml) !== version) return null;
  }
  if (
    !version &&
    issue === "primary page lacks article markup" &&
    notice.verifiedFullSyndication
  ) {
    const published = raw
      .match(/<meta\b[^>]+>/gi)
      ?.find((t) => attribute(t, "property") === "article:published_time");
    const canonical = raw
      .match(/<link\b[^>]+>/gi)
      ?.find((t) => attribute(t, "rel") === "canonical");
    const title = raw.match(/<h1\b[^>]*>([^]*?)<\/h1>/i)?.[1];
    // A real conflicting edition, withdrawal, or explicit closure always holds.
    if (
      (published &&
        Date.parse(attribute(published, "content") ?? "") !==
          Date.parse(notice.announcedAt)) ||
      (canonical &&
        urlIdentity(attribute(canonical, "href")) !==
          urlIdentity(notice.url)) ||
      (title && plain(title) !== notice.sourceTitle) ||
      /התערוכה (?:בוטלה|נדחתה)|אירוע הפתיחה (?:בוטל|נדחה)|הגלריה סגורה|האירוע מבוטל|module (?:has been|is) (?:withdrawn|removed|unavailable)|no longer (?:available|offered)/i.test(
        plain(raw),
      )
    )
      return null;
    // Braude uses non-semantic containers. A summary or challenge page
    // cannot stand in for the original, even with a complete RSS copy.
    const primary = requireBoth && canonical && title
      ? verifyNoticeBody(notice, raw, () => null) : null;
    if (requireBoth && !primary) return null;
    const xml = await permittedPage(feed.url);
    if (xml) version = syndicatedNoticeVersion(notice, xml);
    if (requireBoth && version !== primary) return null;
  }
  if (version && notice.supportingSource) {
    const source = notice.supportingSource;
    const page = await permittedPage(source.url);
    version = page ? supportingVersion(version, source, page) : null;
  }
  if (!version || !notice.agenda) return version;
  const agenda = notice.agenda;
  const other = registry.find(
    (r) => r.key === agenda.source && r.locality === "IL",
  );
  if (
    !other ||
    new URL(other.url).origin !== new URL(agenda.url).origin ||
    new URL(other.url).origin === new URL(url).origin
  )
    return null;
  const corroboration = await permittedPage(agenda.url);
  return corroboration && checkAgenda(agenda, corroboration)
    ? digest(version + JSON.stringify(agenda))
    : null;
}
/** True when the notice's event day (Israel time) is already over. Such notices are never published. */
export function noticeEventPassed(eventDate: string | null | undefined, now: Date) {
  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return false;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(now);
  return eventDate < today;
}
export async function publishEducationNotices(
  db: PrismaClient,
  now = new Date(),
) {
  const failures: unknown[] = [];
  for (const n of notices) {
    try {
      const issued = new Date(n.announcedAt);
      if (+issued > +now || +now - +issued > 7 * day) continue;
      // An event that already took place is not news any more; don't keep rechecking its source.
      if (noticeEventPassed(n.eventDate, now)) continue;
      if (
        await db.publication.findUnique({
          where: { slug: n.slug },
          select: { slug: true },
        })
      )
        continue;
      const feed = noticeFeed(n.source);
      if (!feed || new URL(feed.url).origin !== new URL(n.url).origin) continue;
      const version = await checkNotice(n.url);
      if (!version) {
        console.info(
          "Education notice held",
          n.slug,
          "primary evidence changed",
        );
        continue;
      }
      const robotsUrl = new URL("/robots.txt", feed.url).href,
        rules = await retrieve(robotsUrl);
      if (
        rules !== null &&
        (/<html/i.test(rules) ||
          robotsParser(robotsUrl, rules).isAllowed(feed.url, agent) === false)
      )
        continue;
      const feedXml = await retrieve(feed.url);
      const match =
        feedXml &&
        parseFeed(feedXml).items.some(
          (it: { link?: unknown; title?: unknown; pubDate?: unknown }) =>
            it.link === n.url &&
            typeof it.title === "string" &&
            plain(it.title) === n.sourceTitle &&
            typeof it.pubDate === "string" &&
            Date.parse(it.pubDate) === +issued,
        );
      if (!match) {
        console.info(
          "Education notice held",
          n.slug,
          "RSS evidence unavailable",
        );
        continue;
      }
      const key = digest(n.url);
      await db.newsRecord.createMany({
        data: [
          {
            key,
            source: n.source,
            url: n.url,
            title: n.sourceTitle,
            eventAt: issued,
            status: "REVIEW_REQUIRED",
            stages: ["FETCHED", "PRIMARY_ARTICLE_AND_FEED"],
            evidence: [
              {
                url: feed.url,
                retrieved: now.toISOString(),
                published: issued.toISOString(),
              },
            ],
          },
        ],
        skipDuplicates: true,
      });
      const item = await db.newsRecord.findFirst({
        where: {
          key,
          url: n.url,
          source: n.source,
          status: "REVIEW_REQUIRED",
          eventAt: issued,
        },
      });
      if (!item) {
        console.info(
          "Education notice held",
          n.slug,
          "record under review or source changed",
        );
        continue;
      }
      const evidence = [
        ...(n.agenda
          ? [
              {
                url: n.agenda.url,
                retrieved: now.toISOString(),
                eventDate: n.eventDate,
                scope:
                  "תוכנית הכנס של גוף נוסף מאשרת את התאריך ואת המקום ומציגה את השאלות שנקבעו לדיון.",
              },
            ]
          : []),
        {
          url: n.url,
          published: issued.toISOString(),
          eventDate: n.eventDate,
          retrieved: now.toISOString(),
          claimHash: version,
          scope: n.sourceScope,
        },
        ...(n.supportingSource ? [{
          url: n.supportingSource.url,
          retrieved: now.toISOString(),
          claimHash: version,
          scope: "הפרסום הנוסף אומת מול הכותרת והפסקאות ששימשו לכתבה.",
        }] : []),
        {
          url: registry.find((r) => r.key === n.source)!.url,
          retrieved: now.toISOString(),
          published: issued.toISOString(),
          scope: n.verifiedFullSyndication
            ? "הערוץ הרשמי מפיץ את טקסט המאמר המלא, לצד הכותרת ומועד הפרסום."
            : "ערוץ ההודעות של המוסד מאשר את הכותרת ואת מועד פרסום המקור.",
        },
      ];
      let announce = false;
      await db.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT pg_advisory_xact_lock(648722)::text`;
        if (
          (
            await tx.editorialSetting.findUnique({
              where: { key: "auto-publish" },
            })
          )?.enabled === false ||
          (await tx.publication.findUnique({ where: { slug: n.slug } })) ||
          (await tx.publication.count({ where: newsDay(now) })) >= dailyNewsTarget
        ) {
          console.info(
            "Education notice deferred",
            n.slug,
            "publisher paused, existing publication or daily limit",
          );
          return;
        }
        const claim = await tx.newsRecord.updateMany({
          where: { key: item.key, status: "REVIEW_REQUIRED", eventAt: issued },
          data: {
            status: "PUBLISHED",
            stages: [
              "FETCHED",
              "PRIMARY_ARTICLE_AND_FEED",
              "FACTS_CHECKED",
              "PUBLISHED",
            ],
            evidence,
          },
        });
        if (!claim.count) return;
        await tx.publication.create({
          data: {
            slug: n.slug,
            title: n.title,
            intro: n.intro,
            channel: "news",
            category: "enrichment",
            sections: n.sections,
            resource: n.resource,
            origin: "מערכת KitaNews · בדיקת מקור אוטומטית",
            status: "PUBLISHED",
            version,
            publishedAt: now,
            evidence,
          },
        });
        await tx.releaseEvidenceCheck.create({
          data: {
            slug: n.slug,
            recordKey: item.key,
            source: "notice-" + n.source,
            releaseId: n.url,
            tag: version,
            eventAt: issued,
            nextAt: new Date(+now + day),
          },
        });
        await tx.radarRun.updateMany({
          where: { slot: new Date(Math.floor(+now / 600000) * 600000) },
          data: { published: { increment: 1 } },
        });
        announce = true;
      });
      if (announce) await announceNewsEditions(n);
    } catch (error) {
      if (publisherRefusal(error)) {
        // The publisher refuses automated access or disallows it in robots.txt.
        // Retrying every five minutes cannot change that, so the notice stays
        // held instead of reporting the whole job as failed.
        console.info("Education notice held", n.slug, (error as Error).message);
        continue;
      }
      failures.push(error);
      console.info(
        "Education publisher check deferred",
        n.slug,
        error instanceof Error
          ? error.message.slice(0, 120)
          : "source unavailable",
      );
    }
  }
  if (failures.length)
    throw new AggregateError(
      failures,
      "One or more education notices require rechecking",
    );
}

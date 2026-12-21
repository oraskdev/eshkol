import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { readCatalog } from "../scripts/editorial/catalog";
import { scan, classifyRelease } from "../scripts/editorial/radar";
import { sources } from "../scripts/editorial/sources";
import { feeds } from "../scripts/editorial/discovery";
import { parseIntent } from "../src/lib/learning/intent";
const db = new PrismaClient(),
  now = new Date("2026-12-03T11:00:00Z"),
  s = sources[0];
const release = {
  id: 234,
  tag_name: "v8.1.0",
  name: "Release 8.1.0",
  draft: false,
  prerelease: false,
  published_at: "2026-12-02T15:00:00Z",
  body: "New stable package",
  html_url: s.home + "/releases/tag/v8.1.0",
};
beforeEach(async () => {
  await db.newsRecord.deleteMany();
  await db.newsSource.deleteMany();
  await db.publication.deleteMany({ where: { channel: "news" } });
  await db.radarRun.deleteMany();
  await db.editorialSetting.deleteMany();
});
afterEach(() => vi.unstubAllGlobals());
afterAll(() => db.$disconnect());
async function due() {
  for (const f of [...sources, ...feeds])
    await db.newsSource.upsert({
      where: { key: f.key },
      create: {
        key: f.key,
        url: f.url,
        label: f.key,
        state: "READY",
        nextAt: f.key === s.key ? now : new Date(+now + 86400000),
      },
      update: { nextAt: f.key === s.key ? now : new Date(+now + 86400000) },
    });
}
function responses(tag = s.repo, article = release) {
  return vi.fn(async (input: string | Request | URL) => {
    const u = new URL(String(input));
    if (
      u.origin !== "https://api.github.com" ||
      !u.pathname.startsWith("/repos/" + s.repo + "/")
    )
      throw new Error("Unexpected fetch");
    return Response.json(
      u.pathname.includes("/git/")
        ? { ref: tag === s.repo ? "refs/tags/v8.1.0" : "refs/tags/different" }
        : article,
    );
  });
}
it("validates the independently authored guides, their targets and unique worked sections", () => {
  const guides = readCatalog();
  expect(guides.map((g) => g.slug)).toEqual(
    expect.arrayContaining(["class-committee-activity-brief", "exit-slip"]),
  );
  expect(guides.length).toBeGreaterThanOrEqual(251);
  expect(new Set(guides.map((r) => r.sections[1].text)).size).toBe(
    guides.length,
  );
});
it("retains a public request and excludes private and external return locations", () => {
  const intent = {
    url: "/magazine/exit-slip?q=1#part",
    slug: "magazine-exit-slip",
    action: "save",
    scroll: 411,
  };
  expect(parseIntent(intent)).toMatchObject(intent);
  for (const url of [
    "/world",
    "//example.com",
    "/admin",
    "https://example.com",
    "/learn/../../parent",
  ])
    expect(parseIntent({ ...intent, url })).toBeNull();
});
it("uses a primary release and tag to publish once across concurrent/repeated slots", async () => {
  await due();
  vi.stubGlobal("fetch", responses());
  await Promise.all([scan(db, now), scan(db, now)]);
  await due();
  await scan(db, now);
  expect(await db.publication.count()).toBe(1);
  expect(await db.newsRecord.count()).toBe(1);
  const story = await db.publication.findFirstOrThrow();
  expect(story.evidence).toHaveLength(3);
  expect(story.origin).toBe("מערכת KitaNews");
});
it("withholds conflicting evidence, stale recirculation, unverified URLs and sensitive statements", async () => {
  expect(
    classifyRelease(s, { ...release, published_at: "2025-01-01" }, now),
  ).toBe("DEFERRED");
  expect(
    classifyRelease(
      s,
      { ...release, html_url: "https://unrelated.invalid" },
      now,
    ),
  ).toBe("REVIEW_REQUIRED");
  expect(
    classifyRelease(s, { ...release, body: "security advisory" }, now),
  ).toBe("REVIEW_REQUIRED");
  await due();
  vi.stubGlobal("fetch", responses("other"));
  await scan(db, now);
  expect((await db.newsRecord.findFirstOrThrow()).status).toBe(
    "REVIEW_REQUIRED",
  );
  expect(await db.publication.count()).toBe(0);
});
it("recovers an expired lease, backs off on errors and respects the publishing switch", async () => {
  await due();
  await db.newsSource.update({
    where: { key: s.key },
    data: { leaseId: "abandoned", leaseUntil: new Date(+now - 1000) },
  });
  vi.stubGlobal("fetch", async () => new Response("down", { status: 503 }));
  await scan(db, now);
  expect(
    await db.newsSource.findUnique({ where: { key: s.key } }),
  ).toMatchObject({ state: "RETRY", leaseId: null });
  await due();
  await db.editorialSetting.create({
    data: { key: "auto-publish", enabled: false },
  });
  vi.stubGlobal("fetch", responses());
  await scan(db, now);
  expect(await db.publication.count()).toBe(0);
});

it("publishes one validated queued guide per day across competing workers", async () => {
  const { publishDailyGuide } = await import("../scripts/editorial/upcoming");
  const { upcomingRows } = await import("../scripts/editorial/catalog");
  const slugs = upcomingRows().map((row) => row.slug);
  expect(readCatalog(true)).toHaveLength(readCatalog().length + slugs.length);
  await db.publication.deleteMany({ where: { slug: { in: slugs } } });
  try {
    const when = new Date("2030-04-09T07:00:00Z");
    const runs = await Promise.all([
      publishDailyGuide(db, when),
      publishDailyGuide(db, when),
    ]);
    expect(runs.filter(Boolean)).toEqual([slugs[0]]);
    expect(await publishDailyGuide(db, new Date("2030-04-10T07:00:00Z"))).toBe(
      slugs[1],
    );
  } finally {
    await db.publication.deleteMany({ where: { slug: { in: slugs } } });
  }
});

it("keeps verified news through transient errors and withdraws a deleted original release", async () => {
  const { recheckPublished } = await import("../scripts/editorial/recheck");
  await due();
  vi.stubGlobal("fetch", responses());
  await scan(db, now);
  const tomorrow = new Date(+now + 86400001);
  vi.stubGlobal(
    "fetch",
    async () => new Response("unavailable", { status: 503 }),
  );
  await recheckPublished(db, tomorrow);
  expect((await db.releaseEvidenceCheck.findFirstOrThrow()).lastState).toBe(
    "RETRY",
  );
  expect(
    await db.publication.count({
      where: { status: "PUBLISHED", channel: "news" },
    }),
  ).toBe(1);
  vi.stubGlobal("fetch", async () => new Response("gone", { status: 404 }));
  await recheckPublished(db, new Date(+tomorrow + 3600001));
  expect(
    await db.publication.count({
      where: { status: "PUBLISHED", channel: "news" },
    }),
  ).toBe(0);
  expect((await db.releaseEvidenceCheck.findFirstOrThrow()).lastState).toBe(
    "WITHHELD",
  );
});

it("requires the host's canonical article, exact publication time and unchanged verified fact paragraphs for an education notice", async () => {
  const { noticeVersion, syndicatedNoticeVersion } = await import(
    "../scripts/editorial/education-news"
  );
  const { createHash } = await import("node:crypto");
  const { default: notices } = await import(
    "../content/news/education-notices.json"
  );
  const n = {
    ...notices[0],
    markers: ["טקסט מקורי לבדיקה"],
    verifiedParagraphHashes: [
      createHash("sha256").update("טקסט מקורי לבדיקה").digest("hex"),
    ],
  };
  const html =
    '<link href="' +
    n.url +
    '" rel="canonical"><meta content="' +
    n.announcedAt +
    '" property="article:published_time"><main><h1>' +
    n.sourceTitle +
    "</h1><p>טקסט מקורי לבדיקה</p></main>";
  expect(noticeVersion(n, html)).toMatch(/^[a-f0-9]{64}$/);
  const item =
    "<item><title>" +
    n.sourceTitle +
    "</title><link>" +
    n.url +
    "</link><pubDate>" +
    n.announcedAt +
    "</pubDate><content:encoded><![CDATA[<p>טקסט מקורי לבדיקה</p>]]></content:encoded></item>";
  const feed = (record: string) =>
    '<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>' +
    record +
    "</channel></rss>";
  expect(syndicatedNoticeVersion(n, feed(item))).toBe(noticeVersion(n, html));
  for (const changed of [
    item + item,
    item.replaceAll("content:encoded", "description"),
    item.replace("טקסט מקורי לבדיקה", "שינוי"),
    item.replace(n.url, n.url + "other"),
  ])
    expect(syndicatedNoticeVersion(n, feed(changed))).toBeNull();
  for (const changed of [
    html.replace(n.url, n.url + "other"),
    html.replace(n.announcedAt, "2025-01-10"),
    html.replace("טקסט מקורי לבדיקה", "טקסט מקורי לבדיקה שערכו אותו"),
    html.replace("</main>", "<p>אירוע הפתיחה בוטל</p></main>"),
  ])
    expect(noticeVersion(n, changed)).toBeNull();
});

it("requires the separate institution's structured and visible conference dates and venue to agree", async () => {
  const { checkAgenda } = await import("../scripts/editorial/education-news");
  const { default: editions } = await import(
    "../content/news/education-notices.json"
  );
  const a = editions.find((e) => e.agenda)!.agenda!;
  const event = {
    "@type": "Event",
    name: a.name,
    url: a.url,
    startDate: a.start,
    endDate: a.end,
    eventStatus: "https://schema.org/EventScheduled",
    location: { name: a.venue, address: { streetAddress: a.address } },
  };
  const document =
    '<link rel="canonical" href="' +
    a.url +
    '"><main><p>' +
    a.venue +
    " " +
    a.address +
    " " +
    a.visibleDate +
    '</p></main><script type="application/ld+json">' +
    JSON.stringify(event) +
    "</script>";
  expect(checkAgenda(a, document)).toBe(true);
  expect(
    checkAgenda(a, document.replace(a.start, "2027-12-03T09:00:00+02:00")),
  ).toBe(false);
  expect(checkAgenda(a, document.replace(a.visibleDate, "04/12/2026"))).toBe(
    false,
  );
  expect(
    checkAgenda(a, document.replace("EventScheduled", "EventCancelled")),
  ).toBe(false);
});

it("checks the government publisher's displayed and catalogued publication day without treating comment dates as the edition date", async () => {
  const { libraryPublicationDay, noticeVersion } = await import(
    "../scripts/editorial/education-news"
  );
  const { default: notices } = await import(
    "../content/news/education-notices.json"
  );
  const n = notices.find((x) => x.source === "press-blogs-loc-gov")!;
  const { createHash } = await import("node:crypto");
  const checked = {
    ...n,
    markers: ["A map workshop"],
    verifiedParagraphHashes: [
      createHash("sha256").update("A map workshop").digest("hex"),
    ],
  };
  const day = n.announcedAt.slice(0, 10);
  const fields =
    '<meta name="dc.date" content="' +
    day +
    '"><div class="entry-meta"><p><time datetime="' +
    day +
    '">Public date</time></p></div>';
  const page =
    '<link rel="canonical" href="' +
    n.url +
    '"><article><h1>' +
    n.sourceTitle +
    "</h1>" +
    fields +
    '<p>A map workshop</p><footer><time datetime="2027-01-01">comment</time></footer></article>';
  expect(libraryPublicationDay(fields, n.announcedAt)).toBe(true);
  expect(noticeVersion(checked, page)).toMatch(/^[a-f0-9]{64}$/);
  expect(
    noticeVersion(
      checked,
      page.replace('datetime="' + day, 'datetime="2037-05-05'),
    ),
  ).toBeNull();
  expect(
    noticeVersion(checked, page.replace('name="dc.date"', 'name="modified"')),
  ).toBeNull();
  expect(
    noticeVersion(
      checked,
      page.replace(
        "<article>",
        '<meta property="article:published_time" content="2037-05-05"><article>',
      ),
    ),
  ).toBeNull();
  expect(
    noticeVersion(
      checked,
      page.replace("</article>", "<p>The module is withdrawn</p></article>"),
    ),
  ).toBeNull();
});

it("keeps denied or removed primary articles on hold even with full syndication", async () => {
  const { checkNotice } = await import("../scripts/editorial/education-news");
  const { default: notices } = await import("../content/news/education-notices.json");
  const items = notices.filter((n) =>
    ["kafr-qasim-arabic-public-language", "shenkar-lighting-design-awards-2026"].includes(n.slug),
  );
  expect(items).toHaveLength(2);
  for (const n of items) {
    expect(n.verifiedFullSyndication).toBe(true);
    for (const status of [403, 410, 503]) {
      const requests: string[] = [];
      const rules = new URL("/robots.txt", n.url).href;
      vi.stubGlobal("fetch", async (url: string) => {
        requests.push(url);
        return url === rules
          ? new Response("User-agent: *\nAllow: /")
          : new Response("untrusted response", { status });
      });
      if (status === 410) await expect(checkNotice(n.url)).resolves.toBeNull();
      else await expect(checkNotice(n.url)).rejects.toThrow(
        `Primary publisher unavailable (page, HTTP ${status})`,
      );
      expect(requests).toEqual([rules, n.url]);
    }
  }
});

it("requires the reviewed Braude text in both the original and its feed", async () => {
  const { createHash } = await import("node:crypto");
  const { checkNotice } = await import("../scripts/editorial/education-news");
  const { default: notices } = await import("../content/news/education-notices.json");
  const items = notices.filter(n => n.source === "press-w3-braude-ac-il");
  expect(items).toHaveLength(2);
  for (const n of items) {
    const text = n.markers.join(" ") + " reviewed";
    const backup = n.verifiedParagraphHashes;
    const block = n.slug === "braude-patent-application-headline"
      ? '<div class="n6owBd awi2gc">' + text + "</div>" : "<p>" + text + "</p>";
    const header = '<link rel="canonical" href="' + n.url + '"><h1>' + n.sourceTitle + "</h1>";
    const feed = '<rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><item><link>' +
      n.url + "</link><title><![CDATA[" + n.sourceTitle + "]]></title><pubDate>" +
      new Date(n.announcedAt).toUTCString() + "</pubDate><content:encoded><![CDATA[" + block +
      "]]></content:encoded></item></channel></rss>";
    let article = header + block;
    let xml = feed;
    let rules = "User-agent: *\nAllow: /";
    vi.stubGlobal("fetch", async (url: string) =>
      new Response(url.endsWith("/robots.txt") ? rules : url === n.url ? article : xml));
    try {
      n.verifiedParagraphHashes = [createHash("sha256").update(text).digest("hex")];
      expect(await checkNotice(n.url)).toMatch(/^[a-f0-9]{64}$/);
      for (article of [block, header, header.replace(n.url, n.url + "other") + block,
        article.replace("reviewed", "changed"), article.replace(/<h1>.*?<\/h1>/, "")]) {
        expect(await checkNotice(n.url)).toBeNull();
      }
      article = header + block;
      xml = feed.replace("reviewed", "changed");
      expect(await checkNotice(n.url)).toBeNull();
      xml = feed;
      rules = "User-agent: *\nDisallow: /";
      await expect(checkNotice(n.url)).rejects.toThrow("Publisher permissions");
    } finally {
      n.verifiedParagraphHashes = backup;
      vi.unstubAllGlobals();
    }
  }
});

it("holds education notices whose publisher refuses access instead of failing the job", async () => {
  const { publisherRefusal } = await import(
    "../scripts/editorial/education-news"
  );
  for (const message of [
    "Primary publisher unavailable (robots, HTTP 403)",
    "Primary publisher unavailable (page, HTTP 401)",
    "Primary publisher unavailable (feed, HTTP 451)",
    "Publisher permissions require review",
  ])
    expect(publisherRefusal(Error(message))).toBe(true);
  for (const message of [
    "Primary publisher unavailable (page, HTTP 503)",
    "Primary publisher unavailable (robots, HTTP 429)",
    "Primary publisher unavailable (page, HTTP 500)",
    "fetch failed",
    "The operation was aborted due to timeout",
    "Source exceeds size limit",
  ])
    expect(publisherRefusal(Error(message))).toBe(false);
  expect(publisherRefusal("Publisher permissions require review")).toBe(false);
});

it("accepts only the reviewed Missouri biography change for the original microgrid publication", async () => {
  const { matchesNoticeEvidence } = await import("../scripts/editorial/recheck");
  const slug = "colombia-student-microgrid";
  const prior = "3478bee03577f61f8ef80c235fe18e41ba3dd8de0c056d4303d4763be9255c62";
  const reviewed = "bbba7a3c546c64ce4b614f0dd9267867dbab2ba5d239679541e00ad252db3ba9";
  expect(matchesNoticeEvidence(slug, prior, reviewed)).toBe(true);
  expect(matchesNoticeEvidence(slug, reviewed, reviewed)).toBe(true);
  expect(matchesNoticeEvidence(slug, prior, null)).toBe(false);
  expect(matchesNoticeEvidence(slug, prior, "0".repeat(64))).toBe(false);
  expect(matchesNoticeEvidence(slug, reviewed, prior)).toBe(false);
  expect(matchesNoticeEvidence("other", prior, reviewed)).toBe(false);
});

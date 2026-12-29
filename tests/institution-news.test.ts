import { newsReview, evidenceReason } from "../src/lib/growth/news-review";
import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import { parseFeed } from "../scripts/editorial/discovery";
import {
  checkNewsDraft,
  institutionEvidence,
  publishInstitutionReport,
  recheckInstitution,
} from "../scripts/editorial/institution-news";
import registry from "../content/completion/source-checks.json";
import { resources } from "../src/lib/learning/catalog";

const db = new PrismaClient();
const source = registry.find((s) => s.key === "press-blogs-loc-gov")!;
const url = new URL("/teachers/museum-workshop-test/", source.url).href;
const key = "test-institution-workshop-fixture";
const wire = "education-wire-" + key;
const slug = "education-" + key.slice(0, 18);
const when = "2037-04-10T10:00:00.000Z";
const title = "Workshop for educators on reading maps";
const paragraphs = [
  "The museum's map workshop offers a new drawing activity focused on measuring paths across a paper town map and documenting each decision.",
  "The accompanying teacher resource includes two anonymous map legends and asks participants to compare how their symbols change the directions.",
];
const article =
  '<link href="' +
  url +
  '" rel="canonical"><meta property="article:published_time" content="' +
  when +
  '"><article><h1>' +
  title +
  "</h1>" +
  paragraphs.map((p) => "<p>" + p + "</p>").join("") +
  "</article>";
const channel =
  "<rss><channel><item><link>" +
  url +
  "</link><title>" +
  title +
  "</title><pubDate>" +
  when +
  "</pubDate></item></channel></rss>";

afterAll(() => db.$disconnect());
// Other test files may leave an open breaker behind; start every test with a closed one.
beforeEach(() => db.providerCircuit.deleteMany());
afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  // Simulated provider failures open the shared breaker; each test starts with a closed one.
  await db.providerCircuit.deleteMany();
  await db.releaseEvidenceCheck.deleteMany({ where: { slug } });
  await db.publication.deleteMany({ where: { slug } });
  await db.editorialCharge.deleteMany({ where: { task: wire } });
  await db.editorialOpportunity.deleteMany({ where: { key: wire } });
  await db.newsRecord.deleteMany({ where: { key } });
});
it("binds the publisher's canonical, dated headline and two distinct original paragraphs", () => {
  const evidence = institutionEvidence(url, title, when, article)!;
  expect(evidence.excerpts).toEqual(paragraphs);
  expect(institutionEvidence(url + "wrong", title, when, article)).toBeNull();
  expect(
    institutionEvidence(
      url,
      title,
      when,
      article.replace(when, "2037-04-09T10:00:00Z"),
    ),
  ).toBeNull();
  expect(
    institutionEvidence(
      url,
      title,
      when,
      article.replace(paragraphs[1], paragraphs[0]),
    ),
  ).toBeNull();
  expect(
    institutionEvidence(
      url,
      title,
      when,
      article.replace("anonymous", "clinical"),
    ),
  ).toBeNull();
  expect(
    institutionEvidence(
      url,
      title,
      when,
      article.replace("drawing activity", "writing activity"),
    )!.version,
  ).not.toBe(evidence.version);
});
it("accepts a publisher's printed issue day when no published_time meta exists", () => {
  const dayOnly = article
    .replace(
      '<meta property="article:published_time" content="' + when + '">',
      '<meta name="dc.date" content="2037-04-10">',
    );
  expect(institutionEvidence(url, title, when, dayOnly)!.excerpts).toEqual(paragraphs);
  const timeOnly = article.replace(
    '<meta property="article:published_time" content="' + when + '">',
    '<time datetime="2037-04-10">April 10</time>',
  );
  expect(institutionEvidence(url, title, when, timeOnly)).not.toBeNull();
  expect(
    institutionEvidence(url, title, when, dayOnly.replace("2037-04-10", "2037-04-08")),
  ).toBeNull();
  const undated = article.replace(
    '<meta property="article:published_time" content="' + when + '">',
    "",
  );
  expect(institutionEvidence(url, title, when, undated)).toBeNull();
});
it("finds the article headline after a site-name heading but never accepts a different headline", () => {
  const branded = article.replace("<article>", "<header><h1>Publisher Blog</h1></header><article>");
  expect(institutionEvidence(url, title, when, branded)).not.toBeNull();
  expect(
    institutionEvidence(url, title, when, branded.replace("<h1>" + title, "<h1>Another headline")),
  ).toBeNull();
});
it("retries a missing article behind a successful HTML response and accepts explicit withdrawal", async () => {
  const responses = [
    new Response(""),
    new Response("<html>temporarily unavailable</html>"),
    new Response(""),
    new Response("", { status: 410 }),
  ];
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => responses.shift()),
  );
  const k = "education-wire-" + source.key;
  await expect(
    recheckInstitution(k, url, title, new Date(when)),
  ).rejects.toThrow(/temporarily unavailable/);
  expect(
    await recheckInstitution(k, url, title, new Date(when)),
  ).toBeUndefined();
});
it("publishes one verified, twice-metered report from an official record and schedules a source recheck", async () => {
  vi.stubEnv("OPENAI_API_KEY", "local-fixture");
  vi.stubEnv("KITA_EDITORIAL_MODEL", "on");
  await db.newsRecord.create({
    data: {
      key,
      source: source.key,
      url,
      title,
      eventAt: new Date(when),
      status: "REVIEW_REQUIRED",
      stages: ["FETCHED", "CLASSIFIED", "REVIEW_REQUIRED"],
      evidence: [],
    },
  });
  const draft = validDraft();

  const verdict = {
    accurate: true,
    routine: true,
    privateFree: true,
    independentWriting: true,
    novel: true,
    dated: true,
    useful: true,
    why: "Local synthetic reviewer fixture for validating release, budget and source lifecycle.",
  };
  const models: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (target: string, init?: RequestInit) => {
      if (target === "https://trends.google.com/trending/rss?geo=IL") return new Response("<rss><channel><title>Empty</title></channel></rss>");
      if (target.endsWith("/robots.txt"))
        return new Response("User-agent: *\nAllow: /");
      if (target === source.url) return new Response(channel);
      if (target === url) return new Response(article);
      expect(target).toBe("https://api.openai.com/v1/chat/completions");
      models.push(JSON.parse(String(init?.body)).model);
      return Response.json({
        choices: [
          {
            finish_reason: "stop",
            message: {
              content: JSON.stringify(models.length === 1 ? draft : verdict),
            },
          },
        ],
        usage: { prompt_tokens: 100, completion_tokens: 80 },
      });
    }),
  );
  await publishInstitutionReport(db, new Date(when));
  expect(
    (await db.editorialOpportunity.findUniqueOrThrow({ where: { key: wire } }))
      .state,
  ).toBe("PUBLISHED");
  expect(
    (await db.releaseEvidenceCheck.findUniqueOrThrow({ where: { slug } })).tag,
  ).toBe(institutionEvidence(url, title, when, article)!.version);
  await publishInstitutionReport(db, new Date(when));
  expect(new Set(models).size).toBe(2);
  expect(models.length).toBe(2);
});

it("never rechecks or publishes a notice whose event day has passed (Israel time)", async () => {
  const { noticeEventPassed } = await import("../scripts/editorial/education-news");
  expect(noticeEventPassed("2026-12-03", new Date("2026-12-05T08:00:00Z"))).toBe(true);
  expect(noticeEventPassed("2026-12-05", new Date("2026-12-05T08:00:00Z"))).toBe(false);
  // 23:30 UTC on Dec 4 is already Dec 5 in Israel, so a Dec 4 event is over.
  expect(noticeEventPassed("2026-12-04", new Date("2026-12-04T23:30:00Z"))).toBe(true);
  expect(noticeEventPassed("", new Date())).toBe(false);
  expect(noticeEventPassed(undefined, new Date())).toBe(false);
});

it("widens news selection to general education topics but never past the restricted filter", async () => {
  const { newsTier } = await import("../scripts/editorial/institution-news");
  expect(newsTier("סדנה חדשה למורים במוזיאון")).toBe(2);
  expect(newsTier("Open educational resources for the classroom")).toBe(2);
  expect(newsTier("האוניברסיטה פותחת קורס מקוון באסטרונומיה")).toBe(1);
  expect(newsTier("New research on reading fluency in primary school")).toBe(1);
  expect(newsTier("תוצאות הבחירות לרשויות המקומיות")).toBe(0);
  expect(newsTier("מחקר חדש על טראומה בבית הספר")).toBe(0);
  expect(newsTier("Stock market closes higher")).toBe(0);
});

it("allows ordinary Hebrew headlines about pupils and youth but blocks harm to minors", async () => {
  const { newsTier } = await import("../scripts/editorial/institution-news");
  for (const allowed of [
    "משרד החינוך מפרסם חומרי למידה חדשים לתלמידים לקראת בחינות הבגרות במתמטיקה",
    "סדנה חדשה למורים: פעילויות מדע לילדים בגן",
    "תוכנית קריאה חדשה לבני נוער בספריות הציבוריות",
    "תלמידי כיתות ו׳ משתתפים בתערוכת מדע במוזיאון",
    "Crash course in teaching fractions for primary school teachers",
  ])
    expect(newsTier(allowed), allowed).toBeGreaterThan(0);
  for (const blocked of [
    "תלמיד נפצע בתאונה בדרך לבית הספר",
    "חשד להתעללות בילדים בגן ילדים",
    "נער נעצר בחשד לאלימות בבית הספר",
    "ילדה נעדרת מאז אתמול, המשטרה מחפשת",
    "מורה נחקר בחשד לפגיעה מינית בתלמידה",
    "ירי ליד בית ספר בעיר",
    "Student killed in school bus crash",
    "Teen suicide prevention in schools",
    "Missing child found near school",
    "School shooting leaves pupils injured",
  ])
    expect(newsTier(blocked), blocked).toBe(0);
});

it("admits healthy international education feeds and keeps stale ones quarantined", async () => {
  const { institutionFeedKeys, healthyFeed } = await import("../scripts/editorial/institution-news");
  const keys = institutionFeedKeys();
  expect(keys.length).toBeGreaterThan(50);
  for (const k of ["press-ncte-org", "press-educ-ubc-ca", "press-geography-org-uk", "press-blogs-loc-gov"])
    expect(keys).toContain(k);
  expect(keys).not.toContain("press-ras-ac-uk"); // newest item three months before the check
  expect(keys).not.toContain("press-news-cancerresearchuk-org"); // not an education publisher
  expect(healthyFeed({ checked: "2026-12-03T00:00:00Z", recentItems: 0, latestItemAt: "2026-12-02T00:00:00Z" })).toBe(false);
  expect(healthyFeed({ checked: "2026-12-03T00:00:00Z", recentItems: 4, latestItemAt: "2026-12-02T00:00:00Z" })).toBe(true);
});

it("corroborates ordinary publisher differences but rejects mismatched or foreign pages", async () => {
  const { headlineSimilarity, sameArticleUrl } = await import("../scripts/editorial/institution-news");
  const u = new URL(url);
  const wwwSlashless = "http://www." + u.host + u.pathname.replace(/\/$/, "");
  const withCanonical = (href: string) => article.replace('href="' + url + '"', 'href="' + href + '"');
  // Canonical without trailing slash and with www.
  expect(institutionEvidence(url, title, when, withCanonical(wwwSlashless))).not.toBeNull();
  // No canonical at all: the page fetched from the feed's own origin is its own address.
  expect(institutionEvidence(url, title, when, article.replace(/<link[^>]+>/, ""))).not.toBeNull();
  // Heading with a site-name suffix.
  expect(
    institutionEvidence(url, title, when, article.replace("<h1>" + title, "<h1>" + title + " | Teaching with the Library")),
  ).not.toBeNull();
  // Timestamp a few hours off (publisher time zone).
  expect(institutionEvidence(url, title, when, article.replace(when, "2037-04-10T13:00:00+00:00"))).not.toBeNull();
  // Timestamp a day off, canonical to another article or site, unrelated headline: rejected.
  expect(institutionEvidence(url, title, when, article.replace(when, "2037-04-11T10:00:00Z"))).toBeNull();
  expect(institutionEvidence(url, title, when, withCanonical(url + "other-post/"))).toBeNull();
  expect(institutionEvidence(url, title, when, withCanonical("https://example.org" + u.pathname))).toBeNull();
  expect(
    institutionEvidence(url, title, when, article.replace("<h1>" + title, "<h1>Annual budget report for trustees")),
  ).toBeNull();
  expect(headlineSimilarity("Workshop for educators on reading maps", "Workshop for Educators on Reading Maps!")).toBe(1);
  expect(headlineSimilarity("Workshop for educators on reading maps", "Library budget news")).toBeLessThan(0.8);
  expect(sameArticleUrl("https://example.org/a/", "https://www.example.org/a")).toBe(true);
  expect(sameArticleUrl("https://example.net/a/", "https://example.org/a")).toBe(false);
});

it.each([newsReview.evidence, evidenceReason("published")])("allows only one retry after 12 hours for %s", async (reason) => {
  const now = new Date(Date.parse(when) + 3600000);
  await db.newsRecord.create({
    data: {
      key,
      source: source.key,
      url,
      title,
      eventAt: new Date(when),
      status: "REVIEW_REQUIRED",
      stages: ["FETCHED", "CLASSIFIED", "REVIEW_REQUIRED"],
      evidence: [],
    },
  });
  await db.editorialOpportunity.create({
    data: {
      key: wire,
      cluster: "institution-news",
      query: title,
      state: "HOLD",
      reason,
      source: url,
      assessedAt: new Date(+now - 3600000),
    },
  });
  // The feed no longer lists the item, so the retry holds again.
  vi.stubGlobal(
    "fetch",
    vi.fn(async (target: string) =>
      target.endsWith("/robots.txt")
        ? new Response("User-agent: *\nAllow: /")
        : new Response("<rss><channel><item><link>" + url + "elsewhere/</link><title>Other</title><pubDate>" + when + "</pubDate></item></channel></rss>"),
    ),
  );
  const job = () => db.editorialOpportunity.findUniqueOrThrow({ where: { key: wire } });
  await publishInstitutionReport(db, now);
  expect((await job()).reason).toBe(reason); // still cooling down
  const cooled = new Date(+now - 13 * 3600000);
  await db.editorialOpportunity.update({ where: { key: wire }, data: { assessedAt: cooled } });
  await publishInstitutionReport(db, now);
  const retried = await job();
  expect(retried.state).toBe("HOLD");
  expect(retried.reason).toBe(newsReview.retried + evidenceReason("item"));
  await db.editorialOpportunity.update({ where: { key: wire }, data: { assessedAt: cooled } });
  await publishInstitutionReport(db, now);
  expect(+(await job()).assessedAt).toBe(+cooled); // never a second retry
});

it("reports staleness when no news story has been published for 24 hours", async () => {
  const { warnIfNewsStale } = await import("../scripts/editorial/institution-news");
  const now = new Date("2099-01-01T00:00:00Z");
  expect(await warnIfNewsStale(db, now)).toBe(true);
  await db.publication.create({
    data: {
      slug,
      channel: "news",
      category: "enrichment",
      title: "t",
      intro: "i",
      sections: [],
      resource: resources[0].slug,
      origin: "test",
      evidence: [],
      status: "PUBLISHED",
      version: "v",
      publishedAt: new Date(+now - 3600000),
    },
  });
  expect(await warnIfNewsStale(db, now)).toBe(false);
});
it("reads a scheme-less canonical of the article's own host but never another host's", () => {
  const bare = url.replace(/^https:\/\//, "");
  const page = article.replace('href="' + url + '"', 'href="' + bare + '"');
  expect(institutionEvidence(url, title, when, page)).not.toBeNull();
  const foreign = article.replace('href="' + url + '"', 'href="evil.example.org/teachers/museum-workshop-test/"');
  expect(institutionEvidence(url, title, when, foreign)).toBeNull();
});
it("drops WordPress utm tracking parameters from feed links and keeps any other query", () => {
  const { items } = parseFeed(
    "<rss><channel><item><title>A</title><link>https://www.ort.org.il/a/?utm_source=rss&#038;utm_medium=rss&#038;utm_campaign=a</link></item>" +
      "<item><title>B</title><link>https://www.ort.org.il/b/?p=1&amp;utm_source=rss</link></item>" +
      "<item><title>C</title><link>https://www.ort.org.il/c/?p=2</link></item></channel></rss>",
  );
  expect(items.map((i) => i.link)).toEqual([
    "https://www.ort.org.il/a/",
    "https://www.ort.org.il/b/?p=1",
    "https://www.ort.org.il/c/?p=2",
  ]);
});
it("registers the verified Israeli education sources", () => {
  for (const k of ["press-ort-org-il", "press-teva-org-il"])
    expect(registry.find((r) => r.key === k)?.locality).toBe("IL");
});

it("recognizes source-based student inquiry lessons without admitting generic or sensitive headlines", async () => {
  const { newsTier } = await import("../scripts/editorial/institution-news");
  expect(newsTier("Helping Students Investigate Data and Democracy with Hollerith’s Punch Cards and Census Visualizations")).toBe(2);
  expect(newsTier("Inviting students to compare two maps")).toBe(2);
  expect(newsTier("Helping students investigate political campaigns")).toBe(0);
  expect(newsTier("Helping students with registration")).toBe(0);
});

function validDraft() {
  const intro =
    "בתרחיש ההוראה הבדוי משמשות שתי מפות דמיוניות לתרגול קריאת מקרא ולהשוואת מסלולים בחדר המורים.";
  const teaching =
    "סמנו שתי תחנות במפה ונסחו הוראות בכתב לקבוצה שעוד לא ראתה אותה. בקשו מהקוראים לסמן בעיפרון את הדרך ואת המקום שבו נדרשו להכריע בין פירושים. השוו את שתי הגרסאות לפי ההוראות שהובנו והציעו שינוי אחד בסמל.";
  return {
    eligible: true,
    title: "תרגיל בדיקה מקומי לקריאת מפות",
    intro,
    eventDate: "",
    resource: resources[0].slug,
    sections: [
      {
        heading: "מקרא המפה",
        text:
          teaching +
          " הכינו גרסה בלי שמות רחובות וגרסה שיש בה שמות. הציגו אותן בנפרד וראו באיזו מהן אפשר להסביר את הדרך גם למי שנכנס לבניין מכניסה אחרת. החזירו את המקרא רק בסוף והשוו את הסימונים למסלול שבחרה הקבוצה הראשונה. שמרו על אותו קנה מידה בשתי הגרסאות.",
      },
      {
        heading: "השוואת תוצרים",
        text: "בחרו זוג סמלים שעלול להיראות דומה בדפוס שחור ולבן. הציעו לאחד מהם צורה חדשה ושמרו את מיקומו בדף. בקשו מצוות אחר לזהות תחנת איסוף ומעבר הולכי רגל בעזרת המקרא המעודכן. בקשו הסבר למקרה שבו שתי אפשרויות המסלול מובילות לאותה נקודה אך רק אחת עוברת בתחנת האיסוף. רשמו אילו מילים בהוראה עזרו להכריע ומה צריך להוסיף לפני שמדפיסים מפה לשימוש חוזר. אפשר לסכם באמצעות פתק יציאה ובו תיאור של סימן אחד ושל הפעולה שהוא מציע לקורא לבצע.",
      },
    ],
    anchors: [
      "measuring paths across a paper town map",
      "two anonymous map legends",
    ],
  };
}

it("distinguishes draft failures without returning the draft in the hold reason", () => {
  const draft = validDraft();
  const check = (patch: Partial<typeof draft>) => checkNewsDraft({...draft, ...patch}, paragraphs, []).hold;
  expect(check({})).toBeNull();
  expect(check({ eligible: false, sections: [] })).toBe(newsReview.declined);
  expect(check({ intro: "short" })).toBe(newsReview.structure);
  expect(check({ sections: draft.sections.slice(1) })).toBe(newsReview.structure);
  expect(check({ resource: "no-such-resource" })).toBe(newsReview.resource);
  expect(check({ title: "private@example.org" })).toBe(newsReview.safety);
  expect(check({ anchors: [draft.anchors[0], "unmatched excerpt"] })).toBe(newsReview.missing);
  expect(check({ anchors: [draft.anchors[0], draft.anchors[0]] })).toBe(newsReview.support);
  expect(check({ anchors: [] })).toBe(newsReview.support);
  expect(check({ eventDate: "tomorrow" })).toBe(newsReview.date);
  expect(checkNewsDraft(draft, paragraphs, [draft]).hold).toBe(newsReview.originality);
});

it("joins topical records to their own holds without logging titles, keys or raw reasons", async () => {
  const { topicalNewsCounts } = await import("../scripts/editorial/institution-news");
  const titles = ["School library", "Research", "Teacher workshop", "STEM classroom",
    "Curriculum", "Stock market", "School violence"];
  const records = titles.map((title, i) => ({ title, key: "internal-" + i }));
  const jobs = new Map([
    ["education-wire-internal-0", { state: "HOLD", reason: newsReview.evidence }],
    ["education-wire-internal-1", { state: "HOLD", reason: newsReview.retried + newsReview.evidence }],
    ["education-wire-internal-2", { state: "HOLD", reason: "private note" }],
    ["education-wire-internal-3", { state: "RETRY", reason: "delayed" }],
    ["education-wire-internal-5", { state: "HOLD", reason: newsReview.draft }],
    ["education-wire-internal-6", { state: "HOLD", reason: newsReview.declined }],
  ]);
  // Five holds and five topical titles, but only three records belong to both groups.
  expect(topicalNewsCounts(records, jobs)).toEqual({
    topical: 5, topicalHeld: 3, topicalUnattempted: 1, topicalOtherState: 1,
    topicalHold_evidence: 1, topicalHold_exhausted: 1, topicalHold_other: 1, evidenceCheck_legacy: 2,
  });
  expect(topicalNewsCounts([], jobs)).toEqual({
    topical: 0, topicalHeld: 0, topicalUnattempted: 0, topicalOtherState: 0,
  });
});

it("uses only the Geographical Association post widget, never the related-story cards", () => {
  const address = "https://geography.org.uk/teaching-maps/";
  const headline = article.slice(0, article.indexOf("<article>")).replace(url, address) + "<h1>" + title + "</h1>";
  const card = "<article>" + paragraphs.map(p=>"<p>Related card " + p + "</p>").join("") + "</article>";
  const widget = '<div data-widget_type="theme-post-content.default"><div><div>' +
    paragraphs.map(p=>"<p>" + p + "</p>").join("") + "</div></div></div>";
  const evidence = (html: string) => institutionEvidence(address, title, when, headline + html);
  const result = evidence(card + widget + card);
  expect(result?.excerpts).toEqual(paragraphs);
  expect(evidence(widget)?.version).toBe(result?.version);
  expect(evidence(widget.replace("paper town", "printed city"))?.version).not.toBe(result?.version);
  expect(evidence(card)).toBeNull();
  expect(evidence(widget + widget)).toBeNull();
  expect(evidence(widget.slice(0, -6) + card)).toBeNull();
  expect(evidence("<script>" + widget + "</script>" + card)).toBeNull();
  expect(evidence(widget.replace(paragraphs[1], "") + card)).toBeNull();
  expect(evidence(widget.replace("paper town", "contact@example.org"))).toBeNull();
  expect(institutionEvidence(address, title, "2037-05-01", headline + widget)).toBeNull();
});

it("records just the first failed evidence check and leaves verified articles alone", () => {
  const fail = vi.fn(() => null);
  expect(institutionEvidence(url, title, when, article, fail)).toBeTruthy();
  expect(fail).not.toHaveBeenCalled();
  for (const [html, code] of [
    [article.replace(url, url + "other"), "canonical"],
    [article.replace(when, "2037-03-01"), "published"],
    [article.replace(title, "Unrelated headline"), "headline"],
    [article.replace(/<p>.*?<\/p>/g, ""), "text"],
  ]) {
    expect(institutionEvidence(url, title, when, html, fail)).toBeNull();
    expect(fail).toHaveBeenCalledExactlyOnceWith(code);
    fail.mockClear();
  }
});

it("reads university newsrooms but skips headlines about one person, sport or internal notices", async () => {
  const { institutionFeedKeys, newsTier } = await import("../scripts/editorial/institution-news");
  const keys = institutionFeedKeys();
  for (const k of ["press-news-clemson-edu", "press-today-uconn-edu", "press-plymouth-ac-uk"]) expect(keys).toContain(k);
  expect(newsTier("University opens four AI courses in spring 2027")).toBeGreaterThan(0);
  for (const t of [
    "Neil Example retiring as director of the Center for Career Education",
    "Two engineering faculty named dean of research",
    "College football team wins again",
    "School of Education 2026 year in review",
    "Alumna donates to the campus library",
  ]) expect(newsTier(t), t).toBe(0);
});

it("reads the story, not the cards of other stories, when a site uses <article> only for cards", () => {
  const page = article.slice(0, article.indexOf("<article>")) +
    "<main><h1>" + title + "</h1>" + paragraphs.map((p) => "<p>" + p + "</p>").join("") +
    '<article><h3>Other story</h3><p>A different story about a different subject that must never become evidence for this report.</p></article></main>';
  expect(institutionEvidence(url, title, when, page)!.excerpts).toEqual(paragraphs);
});

it("leaves out a contact paragraph and one passing sensitive mention, but never a sensitive story", () => {
  const extra = (...ps: string[]) => article.replace("</article>", ps.map((p) => "<p>" + p + "</p>").join("") + "</article>");
  const contact = "For questions about the workshop write to the education team at maps@example.org before the first meeting.";
  const passing = "The room was last used for a public debate held before the municipal election in the spring of last year.";
  expect(institutionEvidence(url, title, when, extra(contact, passing))!.excerpts).toEqual(paragraphs);
  expect(institutionEvidence(url, title, when, extra(passing, passing + " Another election followed."))).toBeNull();
  expect(institutionEvidence(url, title, when, article.replace("two anonymous map legends", "two election map legends"))).toBeNull();
});

it("waits without touching the candidates when no AI account has credit, and moves news to xAI when only OpenAI is empty", async () => {
  const { newsProvider, newsCreditPause } = await import("../scripts/editorial/model");
  vi.stubEnv("OPENAI_API_KEY", "local-fixture");
  vi.stubEnv("KITA_EDITORIAL_MODEL", "on");
  vi.stubEnv("KITA_TEXT_PROVIDER", "openai");
  const now = new Date(when);
  const open = (provider: string, category: string) =>
    db.providerCircuit.create({ data: { provider, state: "open", category, retryAt: new Date(+now + 3600000), failures: 1 } });
  await open("openai", "quota");
  expect(await newsCreditPause(db, now)).toBe("quota");
  await db.newsRecord.create({ data: { key, source: source.key, url, title, eventAt: now, status: "REVIEW_REQUIRED",
    stages: ["FETCHED", "CLASSIFIED", "REVIEW_REQUIRED"], evidence: [] } });
  const calls = vi.fn();
  vi.stubGlobal("fetch", calls);
  await publishInstitutionReport(db, now);
  expect(calls).not.toHaveBeenCalled();
  expect(await db.editorialOpportunity.count({ where: { key: wire } })).toBe(0);
  vi.stubEnv("XAI_API_KEY", "local-fixture");
  expect(await newsProvider(db, now)).toBe("xai");
  expect(await newsCreditPause(db, now)).toBeNull();
  await open("xai-text", "auth");
  expect(await newsCreditPause(db, now)).toBe("auth");
});

import { afterAll, afterEach, beforeEach, expect, it, vi } from "vitest";
import { PrismaClient } from "@prisma/client";
import {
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
  const intro =
    "בתרחיש ההוראה הבדוי משמשות שתי מפות דמיוניות לתרגול קריאת מקרא ולהשוואת מסלולים בחדר המורים.";
  const teaching =
    "סמנו שתי תחנות במפה ונסחו הוראות בכתב לקבוצה שעוד לא ראתה אותה. בקשו מהקוראים לסמן בעיפרון את הדרך ואת המקום שבו נדרשו להכריע בין פירושים. השוו את שתי הגרסאות לפי ההוראות שהובנו והציעו שינוי אחד בסמל.";
  const draft = {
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

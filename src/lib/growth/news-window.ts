import registry from "../../../content/completion/source-checks.json";
import { evidenceRows, heldCheck, newsHoldCategory, topicalHoldRows } from "./news-review";

const day = 86400000;
export const prefix = "education-wire-";
// International publishers admitted here are authoritative about their own
// teaching materials; general news or opinion feeds stay out of this list.
const teachingFeeds = new Set([
  "press-blogs-loc-gov",
  "press-open-ed-ac-uk",
  "press-nasa-learning",
  "press-natgeo-education",
  "press-khanacademy-blog",
  "press-snexplores-org",
  "press-eso-org",
  "press-maa-org",
  "press-ras-ac-uk",
  // Education faculties, teacher associations, education-policy bodies and
  // library special collections with their own verified feeds.
  "press-ecs-org",
  "press-ncte-org",
  "press-hechingerreport-org",
  "press-chartered-college",
  "press-historians-org",
  "press-education-wisc-edu",
  "press-theeducationhub-org-nz",
  "press-nasbe-org",
  "press-naeducation-org",
  "press-blogs-ucl-ac-uk",
  "press-geography-org-uk",
  "press-musicmark-org-uk",
  "press-ced-ncsu-edu",
  "press-education-jhu-edu",
  "press-educ-ubc-ca",
  "press-cehd-udel-edu",
  "press-tll-mit-edu",
  "press-asta-edu-au",
  "press-societyforscience-org",
  "press-libraries-mit-edu",
  "press-specialcollections-blog-lib-cam-ac-uk",
  "press-update-lib-berkeley-edu",
  "press-leedsunilibrary-wordpress-com",
  "press-blogs-library-duke-edu",
  "press-americanfolkloresociety-org",
]);
// A feed is healthy when its last registry check found recent dated items and its
// newest item is no older than 60 days; stale or empty feeds stay quarantined.
export const healthyFeed = (r: {
  checked?: string;
  recentItems?: number;
  latestItemAt?: string;
}) => {
  const checked = Date.parse(r.checked ?? ""),
    latest = Date.parse(r.latestItemAt ?? "");
  return (
    (r.recentItems ?? 0) > 0 &&
    Number.isFinite(checked) &&
    Number.isFinite(latest) &&
    checked - latest <= 60 * day
  );
};
// University newsrooms report on their own courses, research and campuses, so they are first-party
// sources too. Each one is already registered and checked in source-checks.json.
const canadian = /(?:^|\.)(?:brocku|mun|ubc|uwinnipeg|westernu|uwindsor|yorku)\.ca$/;
export function academicHost(url: string) {
  if (!URL.canParse(url)) return false;
  const host = new URL(url).hostname;
  return /\.(?:edu|edu\.au|ac\.uk|ac\.za|ac\.il)$/.test(host) || canadian.test(host);
}
export const sources = registry.filter(
  (r) => r.locality === "IL" || ((teachingFeeds.has(r.key) || academicHost(r.url)) && healthyFeed(r)),
);
export const institutionFeedKeys = () => sources.map((s) => s.key);
export const focus =
  /סדנ[אהת]|סדנאות|תערוכ[הת]|משאב[י ]|ערכ[הת] הוראה|מרכז למידה|כנס הוראה|חומרי (?:הוראה|למידה)|פעילות למורים|למורים|לאנשי חינוך|השתלמו(?:ת|יות)|יום עיון|ערב עיון|מערך שיעור|אוסף (?:דיגיטלי|חדש)|\b(?:helping|inviting|encouraging) students (?:to )?(?:investigate|explore|analyze|compare|interpret)\b|workshops?|teaching module|teaching resources?|teaching with primary sources|open textbooks?|professional development|primary sources|lesson plans?|for (?:teaching|teachers|educators|the classroom)|classroom|learning resources?|educator guides?|simulations?|coloring pages|student challenge|open educational resources?|\bOER\b|open ebooks?|exhibit(?:ion)?s?\b/i;
// Second tier: general education and learning news, tried only when no first-tier item is
// left. The restricted filter and the model's accuracy, privacy and usefulness review still apply.
const broad =
  /חינוך|חינוכי|בית ספר|בתי ספר|בתי הספר|למידה|לימודי|הוראה|מורים|מורות|תוכנית לימודים|תכנית לימודים|מדעי?|מוזיאו|ספרי[יה]|אוניברסיט|אקדמי|מחקר|קורס|שנת הלימודים|מתמטיק|קריאה|כתיבה|אוריינות|מוזיק|אומנות|אמנות|היסטורי|גאוגרפ|טבע|סביבה|education|school|curricul|learning|teach|science|museum|librar|research|\bSTEM\b|literacy|math|reading|history|geograph|astronom|nature|campus|universit|college|courses?\b|scholarship|faculty|academ|laborator|scientist|engineer/i;
export const topical = (s: string) => focus.test(s) || broad.test(s);
/** 2: teaching-resource item (first tier), 1: general education news, 0: not eligible. */
// Headlines about one person, sport, fundraising or internal notices are never publishable here. Dropping them
// before the model is called keeps the daily budget for stories that can be written.
export const personal =
  /\bobituar|in memoriam|\bremember(?:s|ing)\b|\bmourns?\b|passed away|\bretir(?:es|ed|ing|ement)\b|\bappointed\b|\bnamed (?:as |the |new |interim )*(?:dean|director|president|provost|chair|vice)|\balum(?:na|nae|nus|ni)?\b|\bathletic|\bfootball|\bbasketball|\bsoccer|\bvolleyball|\bcoach(?:es)?\b|\btouchdown|\bdonat(?:es|ed|ion)|\bdonors?\b|\bdr\. |year in review|annual report|happy holidays|holiday cheer|\bcommittee\b.*\d{4}/i;
export const eligibleTitle = (title: string) =>
  topical(title) && !restricted.test(title) && !personal.test(title);
export const newsTier = (title: string) =>
  restricted.test(title) || personal.test(title) ? 0 : focus.test(title) ? 2 : broad.test(title) ? 1 : 0;
// Sensitive subjects are never reported. Generic words for children, pupils or youth
// are allowed on their own (most Hebrew education headlines contain them); harm
// contexts (abuse, violence, death, injury, accidents, crime, arrests, suicide,
// sexual content, missing or abducted children, war casualties) stay blocked.
export const restricted =
  /מלחמ|טרור|פיגוע|בחירות|מפלג|פוליטי|אלימ|תקיפ|צבאי|חטופ|חטיפ|נפגע|פגיעה|שכול|מיני[תים]|מגונ|אונס|נאנס|התעלל|התעמר|רצח|נרצח|נהרג|הרוג|הריגה|מוות|נפטר|הלוויה|הלווית|תאונ|דריס|שריפ|פשע|פשיע|עבריי|נעצר|מעצר|חשוד|כתב אישום|משטר|שוטר|התאבד|בריונות|חרם חברתי|נעדר|סמים|(?<!\p{L})ירי(?!\p{L})|רפוא|טראומ|אבחו|טיפול נפשי|דיכאון|חוק חדש|תקנות|תנאי קבלה|מועד בחינ|זכו בפרס|קטינ|שמות תלמיד|אובדנ|פצוע|קורב|הטרד|מדבק|תחלוא|hospital|clinical|politic|election|abuse|violen|assault|murder|\bkill|\bdeaths?\b|\bdead\b|\bdie[sd]?\b|fatal|injur|accident|\bcrash(?!\s+course)|\bcrime|criminal|arrest|police|shooting|stabb|suicid|self.harm|sexual|\brap(?:e|ed|ist)\b|molest|kidnap|abduct|missing (?:child|children|student|pupil|girl|boy|teen)|casualt|bully|overdose|traffick|deceased|patient|diagnos|mental health|student names|named children|warfare|\bwar\b|weapon|under.age/iu;

// Same seven-day input window and limit for the publisher and the read-only dashboard.
export function newsWindow(now: Date) {
  return {
    where: {
      source: { in: sources.map((s) => s.key) },
      status: "REVIEW_REQUIRED",
      eventAt: { gte: new Date(+now - 7 * day), lte: now },
    },
    orderBy: { eventAt: "desc" as const },
    take: 250,
  };
}

// An older attempt can still exist after the headline or eligibility rules change.
// Join by record key before counting so unrelated holds cannot explain a topical gap.
export function topicalNewsCounts(
  eligible: ReadonlyArray<{ key: string; title: string }>,
  jobs: ReadonlyMap<string, { state: string; reason: string }>,
) {
  const counts: Record<string, number> = {
    topical: 0, topicalHeld: 0, topicalUnattempted: 0, topicalOtherState: 0,
  };
  for (const record of eligible) {
    if (!newsTier(record.title)) continue;
    counts.topical++;
    const job = jobs.get(prefix + record.key);
    if (!job) counts.topicalUnattempted++;
    else if (job.state !== "HOLD") counts.topicalOtherState++;
    else {
      counts.topicalHeld++;
      const field = "topicalHold_" + newsHoldCategory(job.reason);
      counts[field] = (counts[field] ?? 0) + 1;
      const check = heldCheck(job.reason);
      if (check) {
        const key = "evidenceCheck_" + check;
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }
  }
  return counts;
}

// The registry is the sole source of display names. Source keys, URLs, titles
// and editorial notes never become fields in the dashboard result.
export function heldNewsBySource(
  records: ReadonlyArray<{ source: string; key: string; title: string }>,
  jobs: Parameters<typeof topicalNewsCounts>[1],
) {
  const groups = new Map<string, typeof records[number][]>();
  for (const record of records) {
    const group = groups.get(record.source) ?? [];
    group.push(record);
    groups.set(record.source, group);
  }
  const labels = new Map(sources.map(source => [source.key, source.label]));
  return Array.from(groups).flatMap(([source, group]) => {
    const label = labels.get(source);
    if (!label) return [];
    const counts = topicalNewsCounts(group, jobs);
    if (!counts.topicalHeld) return [];
    return [{
      label,
      topical: counts.topical,
      held: counts.topicalHeld,
      reasons: topicalHoldRows(counts),
      checks: evidenceRows(counts),
      exhausted: counts.topicalHold_exhausted ?? 0,
    }];
  }).sort((a, b) => b.held - a.held || a.label.localeCompare(b.label, "he"));
}

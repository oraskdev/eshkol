import notices from "../../../content/news/education-notices.json";
import { newsSkills } from "../editorial/news-skills";
import { activities } from "../editorial/news-activities";
import { prisma } from "../db";
import { israelDate } from "../dates";
import { hasTranslationRecord, publicationVariants, recentNewsDuration, recentNewsLimit } from "../editorial/news-editions";
import { LOCALES, localePath } from "../i18n/config";
import { dailyNewsTarget, publicationPace, publicationWindow } from "./news-day";

type Publication = Parameters<typeof publicationVariants>[0];

function editionsForDay(date: string, rows: (Publication & { evidence: unknown })[]) {
  const counts = { he: 0, ar: 0, en: 0, ru: 0 };
  // Count originals against today's reviewed catalog, even after the
  // 48-hour news sitemap has stopped listing the article.
  const unlinked: { title: string; href: string; host: string | null }[] = [];
  const anchors: string[] = [];
  const linkedHosts: string[] = [];
  const gaps = rows.flatMap(row => {
    const copies = publicationVariants(row);
    for (const { language } of copies) counts[language]++;
    const missing = LOCALES.filter(locale => !copies.some(c => c.language === locale));
    const activity = activityBySlug.get(row.slug);
    if (!missing.length && activity) {
      anchors.push(activity.anchor);
      const host = primaryHost(row.slug, row.evidence);
      if (host) linkedHosts.push(host);
    }
    if (!missing.length && !activity) {
      unlinked.push({
        title: row.title,
        href: localePath("he", "/news/" + encodeURIComponent(row.slug)),
        host: primaryHost(row.slug, row.evidence),
      });
    }
    return missing.length ? [{ slug: row.slug, title: row.title, missing, needsReview: hasTranslationRecord(row.slug) }] : [];
  });
  return {
    date,
    published: rows.length,
    complete: rows.length - gaps.length,
    linked: anchors.length,
    anchors,
    linkedHosts,
    unlinked,
    gaps,
    missingCopies: gaps.reduce((total, row) => total + row.missing.length, 0),
    languages: LOCALES.map(locale => ({
      locale,
      count: counts[locale],
      remaining: Math.max(0, dailyNewsTarget - counts[locale]),
    })),
  };
}

const activityByAnchor = new Map(activities.map(activity => [activity.anchor, activity]));

// Count original stories and distinct publication dates independently.
// Multiple activities on one busy date must not suggest wider daily coverage.
export function weeklyActivitySkills(days: Pick<ReturnType<typeof editionsForDay>, "date" | "anchors">[]) {
  return newsSkills.map(skill => {
    // Only anchors from fully published, source-matched editions can supply links.
    const examples = days.flatMap(day => day.anchors.flatMap(anchor => {
      const activity = activityByAnchor.get(anchor);
      if (!activity || !skill.anchors.includes(anchor)) return [];
      return [{
        date: day.date,
        href: localePath("he", "/news/" + activity.slug) + "#" + anchor,
        title: activity.title.he,
        translations: LOCALES.filter(locale => locale !== "he").map(locale => ({
          locale,
          title: activity.title[locale],
          href: localePath(locale, "/news/" + activity.slug) + "#" + anchor,
        })),
      }];
    }));
    return {
      examples,
      label: skill.copy.he[0],
      stories: examples.length,
      dates: new Set(examples.map(example => example.date)).size,
    };
  });
}

// Only count fully translated originals still missing an activity. Never derive
// a public label from arbitrary evidence URLs or count an unknown as a publisher.
export function weeklyActivitySources(days: Pick<ReturnType<typeof editionsForDay>, "date" | "unlinked" | "linkedHosts">[]) {
  const linkedCounts = new Map<string, number>();
  const groups = new Map<string | null, { date: string; title: string; href: string }[]>();
  for (const day of days) {
    for (const host of day.linkedHosts) linkedCounts.set(host, (linkedCounts.get(host) ?? 0) + 1);
    for (const { host, title, href } of day.unlinked) {
      const group = groups.get(host) ?? [];
      group.push({ date: day.date, title, href });
      groups.set(host, group);
    }
  }
  return Array.from(groups, ([host, group]) => ({
    // Unmatched articles need not share a publisher, so they have no denominator.
    complete: host ? group.length + (linkedCounts.get(host) ?? 0) : null,
    host, stories: group.length,
    dates: new Set(group.map(item => item.date)).size,
    articles: group.sort((a, b) => a.date.localeCompare(b.date) || a.href.localeCompare(b.href)),
  })).sort((a, b) => Number(!a.host) - Number(!b.host)
    || b.stories - a.stories || (a.host ?? "").localeCompare(b.host ?? ""));
}

// A day with no complete editions cannot tell us anything about activity coverage.
export function weeklyActivityDays(days: readonly Pick<ReturnType<typeof editionsForDay>, "date" | "linked" | "complete">[]) {
  const ready = days.filter(day => day.complete > 0);
  const uncovered = ready.filter(day => day.linked === 0).map(day => day.date).sort();
  const full = ready.filter(day => day.linked === day.complete).length;
  return {
    ready: ready.length,
    full,
    partial: ready.length - full - uncovered.length,
    uncovered,
    excluded: days.length - ready.length,
  };
}

// Rank ready originals only. Keep the chronological rows in their existing order.
export function weeklyActivityPriority(days: readonly { date: string; unlinked: readonly unknown[] }[]) {
  const gaps = days.filter(day => day.unlinked.length > 0)
    .sort((a, b) => b.unlinked.length - a.unlinked.length || a.date.localeCompare(b.date));
  const top = gaps[0];
  return top ? {
    date: top.date,
    count: top.unlinked.length,
    daysWithGaps: gaps.length,
    tied: gaps.filter(day => day.unlinked.length === top.unlinked.length).length,
  } : null;
}

// A quiet news day misses the publication target without creating translation work.
// Calculate the shortfall per date so a historical surplus cannot erase it.
export function weeklyLanguages(days: Pick<ReturnType<typeof editionsForDay>, "published" | "languages">[]) {
  return LOCALES.map(locale => {
    const counts = days.map(day => day.languages.find(row => row.locale === locale)?.count ?? 0);
    return {
      locale,
      editions: counts.reduce((total, count) => total + count, 0),
      daysMet: counts.filter(count => count >= dailyNewsTarget).length,
      missing: days.reduce((total, day, i) => total + day.published - counts[i], 0),
      shortfall: counts.reduce((total, count) => total + Math.max(0, dailyNewsTarget - count), 0),
    };
  });
}

// Count each story once. Multiple missing translations can affect one story.
// Cap each day separately so excess coverage never offsets another day's gap.
export function weeklyCompletion(days: {published: number; complete: number}[]) {
  let daysMet = 0, missingStories = 0, incompleteStories = 0;
  for (const {published, complete} of days) {
    if (complete >= dailyNewsTarget) daysMet++;
    missingStories += Math.max(0, dailyNewsTarget - published);
    incompleteStories += Math.max(0, Math.min(published, dailyNewsTarget) - complete);
  }
  return {daysMet, missingStories, incompleteStories};
}

// The report supplies consecutive completed Jerusalem dates, newest first.
// Do not let today's partial count or a surplus on another date mask a break.
export function editionStreak(days: { date: string; published: number; complete: number }[]) {
  let longest = 0, run = 0;
  const latestGap = days.find(day => day.complete < dailyNewsTarget);
  for (const day of days) {
    run = day.complete >= dailyNewsTarget ? run + 1 : 0;
    longest = Math.max(run, longest);
  }
  if (!latestGap) return { current: days.length, longest, interruption: null };
  const { date, published, complete } = latestGap;
  const originals = Math.max(0, dailyNewsTarget - published);
  return {
    current: days.indexOf(latestGap),
    longest,
    interruption: { date, originals, translations: dailyNewsTarget - complete - originals },
  };
}

// Measure the same published rows as the rolling sitemap, independent of
// calendar days. Corrections can remove translations but never reset the clock.
const activityBySlug = new Map<string, typeof activities[number]>(activities.map(item => [item.slug, item]));

export function recentEditions(now: Date, rows: (Publication & { publishedAt: Date | null; evidence?: unknown })[]) {
  const from = +now - recentNewsDuration;
  const entries = rows.filter(r => r.channel === "news" && r.publishedAt &&
      +r.publishedAt >= from && +r.publishedAt <= +now)
    .sort((a,b) => +b.publishedAt! - +a.publishedAt! || a.slug.localeCompare(b.slug))
    .slice(0, recentNewsLimit)
    .flatMap(row => {
      const variants = publicationVariants(row);
      // Match the archive's reviewed activity links. A corrected original can
      // remain visible while its translations and classroom links are on hold.
      // Check the publication before truncating the map. A clipped alternate
      // is still published and must never trigger a translation request.
      const missing = LOCALES.filter(locale => !variants.some(v => v.language === locale));
      const activity = activityBySlug.has(row.slug) && !missing.length;
      const host = primaryHost(row.slug, row.evidence);
      return variants.map(copy => ({
        host,
        slug: row.slug, locale: copy.language, title: copy.title, activity,
        missing, complete: !missing.length, until: +row.publishedAt! + recentNewsDuration,
      }));
    });
  const included = entries.slice(0, recentNewsLimit);
  const first = included.at(-1)?.until;
  // Only link fully reviewed editions actually included in this map.
  const links = (leaving: boolean) => included.flatMap(item => {
      const activity = item.activity && (item.until === first) === leaving && activityBySlug.get(item.slug);
      return activity ? [{
        locale: item.locale,
        title: activity.title[item.locale],
        href: localePath(item.locale, "/news/" + item.slug) + "#" + activity.anchor,
      }] : [];
    });
  // The first edition is always Hebrew. Count each story once, even at the
  // sitemap limit. Never propose a new activity while translations are held.
  const withoutActivity = included.filter(item => item.locale === "he" && !item.activity);
  const editionHolds = withoutActivity.filter(item => !item.complete).reverse().map(item => ({
    href: localePath("he", "/news/" + item.slug),
    title: item.title,
    missing: item.missing,
    needsReview: hasTranslationRecord(item.slug),
    expires: new Date(item.until).toISOString(),
  }));
  const candidates = withoutActivity.filter(item => item.complete).reverse().map(item => ({
    host: item.host,
    title: item.title,
    href: localePath("he", "/news/" + item.slug),
    expires: new Date(item.until).toISOString(),
    withinSixHours: item.until <= +now + 6 * 3600000,
  }));
  // Hebrew leads each reviewed set. Count one story per skill even if the
  // sitemap limit clips some of its translations.
  const reviewed = included.filter(item => item.locale === "he" && item.activity);
  const skills = newsSkills.map(skill => {
    const matches = reviewed.filter(item => skill.anchors.includes(activityBySlug.get(item.slug)!.anchor));
    const expiring = matches.filter(item => item.until === first).length;
    return {
      label: skill.copy.he[0],
      stories: matches.length,
      expiring,
      remaining: matches.length - expiring,
    };
  });
  // Aggregate the exact same in-window stories as the candidate list.
  // A missing source match must not be mistaken for a translation hold.
  const sources = new Map<string | null, { host: string | null; reviewed: number; ready: number; held: number }>();
  for (const { locale, host, activity, complete } of included) {
    if (locale !== "he") continue;
    const group = sources.get(host) ?? { host, reviewed: 0, ready: 0, held: 0 };
    if (activity) group.reviewed++;
    else if (complete) group.ready++;
    else group.held++;
    sources.set(host, group);
  }
  const bySource = [...sources.values()].sort((a, b) =>
    b.ready - a.ready || b.held - a.held || (a.host ?? "").localeCompare(b.host ?? ""));
  // Candidates are already ordered by expiry. Keep the earliest deadline
  // for each verified publisher, without assigning unknown evidence a host.
  const deadlines = new Map<string, { next: typeof candidates[number]; dueSoon: number }>();
  for (const item of candidates) {
    if (!item.host) continue;
    const deadline = deadlines.get(item.host) ?? { next: item, dueSoon: 0 };
    if (item.withinSixHours) deadline.dueSoon++;
    deadlines.set(item.host, deadline);
  }
  const sourceDeadlines = Array.from(deadlines, ([host, value]) => ({ host, ...value }));
  return {
    sourceDeadlines,
    bySource,
    skills,
    stories: new Set(included.map(item => item.slug)).size,
    editions: included.length,
    limited: entries.length > included.length,
    candidates,
    dueSoon: candidates.filter(item => item.withinSixHours).length,
    editionHolds,
    awaitingEditions: editionHolds.length,
    leavingActivities: links(true),
    laterActivities: links(false),
    next: first === undefined ? null : new Date(first).toISOString(),
    languages: LOCALES.map(locale => {
      const items = included.filter(item => item.locale === locale);
      const expiring = items.filter(item => item.until === first);
      return {
        locale, count: items.length, expiring: expiring.length,
        withActivity: items.filter(item => item.activity).length,
        expiringWithActivity: expiring.filter(item => item.activity).length,
      };
    }),
  };
}

// Only a reviewed primary URL can supply a display label. Ignore extra
// evidence (feeds, agendas) and never pass raw evidence to the report.
const primaryLinks = new Map(notices.map(row => [row.slug, row.url]));
function primaryHost(slug: string, evidence: unknown) {
  const url = primaryLinks.get(slug);
  return url && Array.isArray(evidence) && evidence.some(item => item?.url === url)
    ? new URL(url).hostname : null;
}

export function dailyNewsSources(stories: readonly { slug: string; evidence: unknown }[]) {
  const counts = new Map<string, number>();
  let unmatched = 0;
  for (const { slug, evidence } of stories) {
    const host = primaryHost(slug, evidence);
    if (!host) {
      unmatched++;
      continue;
    }
    counts.set(host, (counts.get(host) ?? 0) + 1);
  }
  const hosts = Array.from(counts, ([host, count]) => ({ host, count }))
    .sort((a,b) => b.count - a.count || a.host.localeCompare(b.host));
  return { hosts, unmatched };
}

const supportingLinks = new Map(notices.map(row => [row.slug, row.supportingSource?.url]));

// Measure stored publication receipts. The RSS feed and unrelated links
// cannot satisfy a story's requirement for a second reviewed page.
export function supportingReceipts(stories: readonly { slug: string; evidence: unknown }[]) {
  let required = 0, matched = 0;
  for (const { slug, evidence } of stories) {
    const url = supportingLinks.get(slug);
    if (!url) continue;
    required++;
    if (!Array.isArray(evidence)) continue;
    const primary = evidence.find(item => item?.url === primaryLinks.get(slug));
    if (typeof primary?.claimHash === "string" && /^[a-f0-9]{64}$/.test(primary.claimHash) &&
        evidence.some(item => item?.url === url && item.claimHash === primary.claimHash)) matched++;
  }
  return { required, matched };
}

export async function newsEditionReport(now: Date) {
  // Recheck against the current text, including corrections made after midnight.
  const rows = await prisma.publication.findMany({
    where: publicationWindow(now),
    select: { evidence: true, channel: true, slug: true, title: true, intro: true, sections: true, publishedAt: true, updatedAt: true },
    orderBy: { slug: "asc" },
  });
  const byDate = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!row.publishedAt) continue;
    const date = israelDate(row.publishedAt).toISOString().slice(0, 10);
    const group = byDate.get(date) ?? [];
    group.push(row);
    byDate.set(date, group);
  }
  const pace = publicationPace(now, rows);
  const daily = ({ date }: { date: string }) => editionsForDay(date, byDate.get(date) ?? []);
  const previous = pace.completed.map(daily);
  // Build links only for correction-checked public editions. Use the same
  // Jerusalem publication window for the historical receipt panel and CSV counts.
  const articlesFor = ({ date }: {date: string}) => (byDate.get(date) ?? []).flatMap(row =>
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)
      ? publicationVariants(row).map(({ language, title, revised }) => ({
          revised, updated: new Date(Math.max(+row.updatedAt, +row.publishedAt!)).toISOString(),
          locale: language, title, path: localePath(language, "/news/" + row.slug),
        }))
      : []);
  return {
    ...daily(pace.today),
    sources: dailyNewsSources(byDate.get(pace.today.date) ?? []),
    supporting: supportingReceipts(byDate.get(pace.today.date) ?? []),
    recent: recentEditions(now, rows),
    articles: articlesFor(pace.today),
    previousArticles: pace.completed.flatMap(day =>
      articlesFor(day).map(article => ({...article, date:day.date}))),
    pace,
    previous,
    weekly: weeklyLanguages(previous),
    completion: weeklyCompletion(previous),
    outstanding: previous.reduce((n, day) => n + day.missingCopies, 0),
  };
}

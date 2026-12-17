import { prisma } from "@/lib/db";
import { findResource } from "@/lib/learning/catalog";
import { findColoring } from "@/lib/learning/coloring";
import { findStudio } from "@/lib/learning/studio";
import { findTool } from "@/lib/learning/tool-catalog";
import { puzzle } from "@/lib/learning/puzzle-index";
import { findWorksheet } from "@/lib/learning/worksheet-catalog";
import { findGuide } from "@/lib/activity-guides";
import type { growthPeriod } from "./period";

/**
 * Super-admin drill-down behind the "download events" card on the growth dashboard.
 *
 * Source: LearningEvent rows with kind "download". They are written by
 * /api/learning/action only for signed-in public learning accounts, so every row
 * maps to one LearningAccount and one item slug. The requested file format is NOT
 * stored on the event, and an event is a request for a file link, not proof that
 * the file was saved.
 */

export const DOWNLOAD_KIND = "download";
export const RECENT_PAGE_SIZE = 50;
export const TOP_ITEMS = 50;
export const TOP_ACCOUNTS = 50;
/** Recent items listed per account in the "who downloaded" table. */
export const RECENT_PER_ACCOUNT = 3;

/**
 * Explicit allowlist for account rows on this page. Never add passwordHash,
 * googleSub, shareCode, sessions, links or anything token-like here.
 */
export const DOWNLOAD_ACCOUNT_SELECT = {
  id: true, email: true, createdAt: true, persona: true, qaSynthetic: true,
  signupMethod: true, signupAction: true, signupChannel: true, signupSource: true, signupLanding: true,
} as const;

export type ItemType = "worksheet" | "lesson" | "article" | "coloring" | "game" | "tool" | "studio" | "activity" | "unknown";
export const ITEM_TYPE_HE: Record<ItemType, string> = {
  worksheet: "דף עבודה", lesson: "שיעור / משאב למידה", article: "כתבה (מגזין / חדשות)", coloring: "דף צביעה",
  game: "משחק", tool: "כלי", studio: "סטודיו", activity: "פעילות", unknown: "לא מזוהה",
};

export type ItemInfo = { slug: string; title: string; type: ItemType; band: string | null; href: string | null };
export type ArticleRef = { slug: string; channel: string; title: string; status: string };

/** Resolve a LearningEvent slug to a title, type, grade band and public link with the catalog helpers. */
export function describeItem(slug: string, articles: Map<string, ArticleRef> = new Map()): ItemInfo {
  const base = { slug, band: null as string | null, href: null as string | null };
  if (slug.startsWith("game-")) {
    const g = puzzle(slug.slice(5));
    if (g) return { ...base, title: g[1], type: "game", href: "/games/" + g[0] };
  }
  const color = findColoring(slug);
  if (color) return { ...base, title: color.name, type: "coloring", href: "/coloring/" + color.slug };
  const studio = findStudio(slug);
  if (studio) return { ...base, title: studio.title, type: "studio", href: "/studio/" + studio.slug };
  const tool = findTool(slug);
  if (tool) return { ...base, title: tool.title, type: "tool", href: "/tools/" + tool.slug };
  const sheet = findWorksheet(slug);
  if (sheet) return { ...base, title: sheet.title, type: "worksheet", band: sheet.band || null, href: "/worksheets/" + sheet.slug };
  const article = /^(magazine|news)-/.test(slug) ? articles.get(slug.replace(/^(magazine|news)-/, "")) : undefined;
  if (article && slug === article.channel + "-" + article.slug)
    return { ...base, title: article.title, type: "article", href: article.status === "PUBLISHED" ? "/" + article.channel + "/" + article.slug : null };
  if (/^(magazine|news)-/.test(slug)) return { ...base, title: slug, type: "article" };
  const r = findResource(slug);
  if (r) return { ...base, title: r.title, type: "lesson", band: r.band || null, href: "/learn/" + r.slug };
  const guide = findGuide(slug);
  if (guide) return { ...base, title: guide.title, type: "activity", href: "/activities/" + guide.slug };
  return { ...base, title: slug, type: "unknown" };
}

export type DownloadQuery = { qa?: string; page?: string };
export type DownloadFilter = { qa: "include" | "exclude"; page: number };
export function parseDownloadQuery(q: DownloadQuery): DownloadFilter {
  return {
    // Default matches the dashboard card, which counts every account's events.
    qa: q.qa === "exclude" ? "exclude" : "include",
    page: Math.max(1, Math.min(10_000, Number.parseInt(String(q.page ?? "1"), 10) || 1)),
  };
}

type Period = Pick<ReturnType<typeof growthPeriod>, "since" | "until">;
export type Tally = { name: string; downloads: number; accounts: number };

export async function downloadReport(period: Period, f: DownloadFilter) {
  const where = {
    kind: DOWNLOAD_KIND,
    at: { gte: period.since, lt: period.until },
    ...(f.qa === "exclude" ? { account: { qaSynthetic: false } } : {}),
  };
  const [total, pairs, lastByAccount, recent] = await Promise.all([
    prisma.learningEvent.count({ where }),
    prisma.learningEvent.groupBy({ by: ["slug", "accountId"], where, _count: { _all: true } }),
    prisma.learningEvent.groupBy({ by: ["accountId"], where, _max: { at: true } }),
    prisma.learningEvent.findMany({
      where, orderBy: [{ at: "desc" }, { id: "desc" }],
      skip: (f.page - 1) * RECENT_PAGE_SIZE, take: RECENT_PAGE_SIZE,
      select: { at: true, slug: true, accountId: true },
    }),
  ]);

  // Per item and per account totals from one (slug, account) grouping.
  const items = new Map<string, { downloads: number; accounts: number }>();
  const people = new Map<string, { downloads: number; items: number }>();
  for (const p of pairs) {
    const n = p._count._all;
    const i = items.get(p.slug) ?? { downloads: 0, accounts: 0 };
    i.downloads += n; i.accounts += 1; items.set(p.slug, i);
    const a = people.get(p.accountId) ?? { downloads: 0, items: 0 };
    a.downloads += n; a.items += 1; people.set(p.accountId, a);
  }
  const last = new Map(lastByAccount.map((r) => [r.accountId, r._max.at]));

  // Persona of every downloading account (only id + persona are loaded for the breakdown).
  const allIds = [...people.keys()];
  const personaRows = allIds.length
    ? await prisma.learningAccount.findMany({ where: { id: { in: allIds } }, select: { id: true, persona: true } })
    : [];
  const personaOf = new Map(personaRows.map((r) => [r.id, r.persona]));

  const topAccountIds = [...people.entries()]
    .sort((a, b) => b[1].downloads - a[1].downloads || +(last.get(b[0]) ?? 0) - +(last.get(a[0]) ?? 0))
    .slice(0, TOP_ACCOUNTS).map(([id]) => id);
  const detailIds = [...new Set([...topAccountIds, ...recent.map((r) => r.accountId)])];
  const [accountRows, accountRecent] = await Promise.all([
    detailIds.length ? prisma.learningAccount.findMany({ where: { id: { in: detailIds } }, select: DOWNLOAD_ACCOUNT_SELECT }) : [],
    topAccountIds.length
      ? prisma.learningEvent.findMany({
          where: { ...where, accountId: { in: topAccountIds } },
          orderBy: [{ at: "desc" }, { id: "desc" }],
          take: topAccountIds.length * 25,
          select: { accountId: true, slug: true, at: true },
        })
      : [],
  ]);
  const accountById = new Map(accountRows.map((a) => [a.id, a]));
  const recentByAccount = new Map<string, string[]>();
  for (const e of accountRecent) {
    const list = recentByAccount.get(e.accountId) ?? [];
    if (list.length < RECENT_PER_ACCOUNT && !list.includes(e.slug)) list.push(e.slug);
    recentByAccount.set(e.accountId, list);
  }

  // Titles for magazine/news slugs come from the Publication table (title, channel, status only).
  const allSlugs = new Set([...items.keys(), ...recent.map((r) => r.slug), ...[...recentByAccount.values()].flat()]);
  const articleSlugs = [...allSlugs].filter((s) => /^(magazine|news)-/.test(s)).map((s) => s.replace(/^(magazine|news)-/, ""));
  const articleRows = articleSlugs.length
    ? await prisma.publication.findMany({ where: { slug: { in: articleSlugs } }, select: { slug: true, channel: true, title: true, status: true } })
    : [];
  const articles = new Map(articleRows.map((a) => [a.slug, a]));
  const info = new Map([...allSlugs].map((s) => [s, describeItem(s, articles)]));
  const item = (s: string) => info.get(s)!;

  const topItems = [...items.entries()]
    .map(([slug, v]) => ({ ...item(slug), ...v }))
    .sort((a, b) => b.downloads - a.downloads || b.accounts - a.accounts || a.slug.localeCompare(b.slug));

  const byType = new Map<string, { downloads: number; accounts: Set<string> }>();
  const byPersona = new Map<string, { downloads: number; accounts: Set<string> }>();
  const bump = (m: typeof byType, key: string, n: number, id: string) => {
    const v = m.get(key) ?? { downloads: 0, accounts: new Set<string>() };
    v.downloads += n; v.accounts.add(id); m.set(key, v);
  };
  for (const p of pairs) {
    bump(byType, ITEM_TYPE_HE[item(p.slug).type], p._count._all, p.accountId);
    bump(byPersona, personaOf.get(p.accountId) ?? "לא נבחר", p._count._all, p.accountId);
  }
  const tally = (m: typeof byType): Tally[] =>
    [...m.entries()].map(([name, v]) => ({ name, downloads: v.downloads, accounts: v.accounts.size }))
      .sort((a, b) => b.downloads - a.downloads || a.name.localeCompare(b.name, "he"));

  const accounts = topAccountIds.flatMap((id) => {
    const a = accountById.get(id);
    if (!a) return [];
    return [{
      ...a, downloads: people.get(id)!.downloads, items: people.get(id)!.items, lastAt: last.get(id) ?? null,
      recentItems: (recentByAccount.get(id) ?? []).map(item),
    }];
  });

  return {
    total,
    distinctItems: items.size,
    distinctAccounts: people.size,
    topItems: topItems.slice(0, TOP_ITEMS),
    byType: tally(byType),
    byPersona: tally(byPersona),
    accounts,
    recent: recent.map((r) => ({ at: r.at, item: item(r.slug), account: accountById.get(r.accountId) ?? null })),
    pages: Math.max(1, Math.ceil(total / RECENT_PAGE_SIZE)),
  };
}

import { prisma } from "../db";
import { SITE } from "../public-site";
import { classifyState, STATE_INFO } from "../seo/autopilot";
import { newsCatalogs } from "./news-catalog-receipts";

// Read only the last local inspection. Refreshing the dashboard consumes no provider quota.
export async function newsInspections(db = prisma) {
  const rows = await db.seoUrlStatus.findMany({
    where: { inSitemap: true, url: { in: newsCatalogs.map(({path}) => SITE + path) } },
    select: { url:true, inspectedAt:true, lastCrawlAt:true, verdict:true, coverageState:true, googleCanonical:true },
  });
  return newsCatalogs.map(({locale, path, date}) => {
    const row = rows.find(r => r.url === SITE + path);
    const catalog = { locale, path, date };
    if (!row?.inspectedAt) return { ...catalog, result: null };
    const state = classifyState(row.verdict, row.coverageState);
    const conflict = state !== "error" && !!row.googleCanonical && row.googleCanonical !== row.url;
    const checked = row.inspectedAt.toISOString();
    const crawl = row.lastCrawlAt?.toISOString() ?? null;
    // A revision date has no time of day. A same-day crawl cannot prove which text Google saw.
    const older = !!date && (checked.slice(0,10) < date || (!!crawl && crawl.slice(0,10) < date));
    const status = conflict ? "Google בחרה כתובת אחרת" :
      state === "uninspected" ? "אין מסקנה שמורה" : STATE_INFO[state].label;
    const hint = conflict ? "בדקו את הקישור הקנוני ואת קישורי השפות בעמוד." :
      state === "uninspected" || (older && state === "indexed") ? "בדקו את תוצאת הבדיקה הבאה." : STATE_INFO[state].hint;
    return { ...catalog, result: { checked, crawl, older, status, hint } };
  });
}

type Today = Awaited<ReturnType<typeof import("./news-edition-report").newsEditionReport>>;

// An inspection can predate publication when a URL has been republished.
// Label the saved observation by its own timestamp, without inferring current visibility.
export async function editionInspections({ articles }: Pick<Today, "articles">) {
  if (!articles.length) return [];
  const rows = await prisma.seoUrlStatus.findMany({
    where: { inSitemap: true, url: { in: articles.map(({path}) => SITE + path) } },
    select: { url:true, inspectedAt:true, verdict:true, coverageState:true, googleCanonical:true },
  });
  const byUrl = new Map(rows.map(row => [row.url, row]));
  return articles.map(article => {
    const record = byUrl.get(SITE + article.path);
    if (!record?.inspectedAt) return { ...article, checked:null, status:"אין בדיקה שמורה" };
    const state = classifyState(record.verdict, record.coverageState);
    const conflict = state !== "error" && record.googleCanonical && record.googleCanonical !== record.url;
    const status = conflict ? "Google בחרה כתובת אחרת" :
      state === "uninspected" ? "אין מסקנה שמורה" : STATE_INFO[state].label;
    return { ...article, checked:record.inspectedAt.toISOString(), status };
  });
}

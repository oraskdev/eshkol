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
    // Failed refreshes can leave crawl and canonical values from an earlier result.
    const crawl = state === "error" ? null : row.lastCrawlAt?.toISOString() ?? null;
    const group = state === "error" ? "failed" : catalogTiming(date, checked, crawl);
    const older = group === "older";
    const status = conflict ? "Google בחרה כתובת אחרת" :
      state === "uninspected" ? "אין מסקנה שמורה" : STATE_INFO[state].label;
    const hint = state === "error" ? STATE_INFO.error.hint :
      group !== "current" ? "המתינו לבדיקה ולסריקה אחרי עדכון העמוד לפני הסקת מסקנות." :
      conflict ? "בדקו את הקישור הקנוני ואת קישורי השפות בעמוד." :
      state === "uninspected" ? "בדקו את תוצאת הבדיקה הבאה." : STATE_INFO[state].hint;
    return { ...catalog, result: { checked, crawl, older, group, status, hint } };
  });
}

// The catalog may have changed several times on a single UTC date.
export function catalogTiming(date: string | undefined | null, checked: string, crawl: string | null) {
  if (!date) return "unknown";
  if (checked < date || (crawl && crawl < date)) return "older";
  if (!crawl || crawl > checked) return "unknown";
  if (date.length === 10 && (checked.startsWith(date) || crawl.startsWith(date))) return "unknown";
  return "current";
}

type Today = Awaited<ReturnType<typeof import("./news-edition-report").newsEditionReport>>;

// A date-only revision does not establish the order of two events on the same UTC day.
function compareRevision(article: Today["articles"][number], checked: string, crawl: string | null) {
  const { updated, revised } = article;
  const older = (at: string) => at < updated || (!!revised && at < revised);
  // The saved response cannot attest to a crawl that happened after the lookup.
  if (crawl && crawl > checked)
    return { group:"unknown", timing:"מועד הסריקה מאוחר ממועד הבדיקה. נדרשת בדיקה חוזרת." } as const;
  if (older(checked)) return { group:"older", timing:"הבדיקה קדמה לעדכון המהדורה." } as const;
  if (crawl && older(crawl)) return { group:"older", timing:"הסריקה האחרונה קדמה לעדכון המהדורה." } as const;
  if (!crawl) return { group:"unknown", timing:"אין מועד סריקה שמור להשוואה." } as const;
  if (revised && (checked.slice(0, 10) === revised || crawl.slice(0, 10) === revised))
    return { group:"unknown", timing:"אין שעת עדכון מדויקת באותו יום. סדר הפעולות אינו ידוע." } as const;
  return { group:"current", timing:null } as const;
}

export function editionTiming(...args: Parameters<typeof compareRevision>) {
  return compareRevision(...args).timing;
}

export async function editionInspections({ articles }: Pick<Today, "articles">) {
  if (!articles.length) return [];
  const rows = await prisma.seoUrlStatus.findMany({
    where: { inSitemap: true, url: { in: articles.map(({path}) => SITE + path) } },
    select: { url:true, inspectedAt:true, lastCrawlAt:true, verdict:true, coverageState:true, googleCanonical:true },
  });
  const byUrl = new Map(rows.map(row => [row.url, row]));
  return articles.map(article => {
    const record = byUrl.get(SITE + article.path);
    if (!record?.inspectedAt) return { ...article, confirmed:false, canonical:"unknown" as const, checked:null, crawl:null, group:"missing" as const, timing:null, status:"אין בדיקה שמורה" };
    const state = classifyState(record.verdict, record.coverageState);
    // A failed lookup may leave a previous canonical behind. Keep provider URLs private.
    const canonical = state === "error" || !record.googleCanonical ? "unknown" as const
      : record.googleCanonical === record.url ? "same" as const : "different" as const;
    const status = canonical === "different" ? "Google בחרה כתובת אחרת" :
      state === "uninspected" ? "אין מסקנה שמורה" : STATE_INFO[state].label;
    const checked = record.inspectedAt.toISOString();
    // A failed attempt can leave crawl fields from an older successful inspection.
    const crawl = state === "error" ? null : record.lastCrawlAt?.toISOString() ?? null;
    const assessment = state === "error"
      ? { group:"failed" as const, timing:"נדרשת בדיקה חוזרת." }
      : compareRevision(article, checked, crawl);
    // Require direct evidence for this revision and URL, even if an older coverage label survives.
    const confirmed = assessment.group === "current" && canonical === "same" && record.verdict === "PASS";
    return { ...article, confirmed, canonical, checked, crawl, ...assessment, status };
  });
}

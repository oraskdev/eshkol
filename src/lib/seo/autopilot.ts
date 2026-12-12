// SEO autopilot: pure rules shared by the editorial runner job, the admin report and the public
// discovery block. Runner-safe: no "server-only", no Next.js or database imports, no network.
// Only public URLs and Google's index status flow through here; nothing personal, no secrets.

export const SECTIONS = ["learn", "tools", "worksheets", "news", "magazine", "games", "other"] as const;
export type Section = (typeof SECTIONS)[number];

export const SECTION_LABEL: Record<Section, string> = {
  learn: "שיעורים",
  tools: "כלים ומחשבונים",
  worksheets: "דפי עבודה",
  news: "חדשות",
  magazine: "מגזין",
  games: "משחקים",
  other: "שאר העמודים",
};

/** Daily URL Inspection budget (Google allows 2,000/day and 600/min per property). */
export const DAILY_INSPECTIONS = 1200;
/** Indexed URLs are re-checked after this long. */
export const RECHECK_INDEXED_MS = 14 * 86_400_000;
/** A URL is sent to IndexNow at most once per this window. */
export const INDEXNOW_EVERY_MS = 7 * 86_400_000;
export const DISCOVERY_SECTIONS = ["learn", "tools", "worksheets"] as const;
export const DISCOVERY_LIMIT = 12;

const DAY = 86_400_000;
const LOCALE = /^\/(?:ar|en|ru)(?=\/|$)/u;

/** Section of a public path, from its first segment (a language prefix is ignored). */
export function sectionOf(pathOrUrl: string): Section {
  let path = pathOrUrl;
  if (/^https?:\/\//u.test(path)) path = URL.canParse(path) ? new URL(path).pathname : "/";
  path = path.replace(LOCALE, "") || "/";
  const first = path.split("/")[1] ?? "";
  return (SECTIONS as readonly string[]).includes(first) && first !== "other" ? (first as Section) : "other";
}

export const dayKey = (now: number) => new Date(now).toISOString().slice(0, 10);
export const startOfDay = (now: number) => Date.parse(dayKey(now) + "T00:00:00Z");

// --- Coverage states --------------------------------------------------------------------------

export const STATE_KEYS = [
  "indexed",
  "discovered",
  "crawled",
  "unknown",
  "duplicate",
  "noindex",
  "redirect",
  "not-found",
  "soft-404",
  "blocked",
  "server-error",
  "error",
  "other",
  "uninspected",
] as const;
export type StateKey = (typeof STATE_KEYS)[number];

export type StateInfo = {
  label: string;
  /** What Google's state means, in plain Hebrew. */
  explain: string;
  /** What to do about it. */
  hint: string;
  indexed: boolean;
  /** Eligible for automatic IndexNow resubmission. */
  resubmit: boolean;
};

export const STATE_INFO: Record<StateKey, StateInfo> = {
  indexed: {
    label: "באינדקס",
    explain: "העמוד נמצא באינדקס של Google ויכול להופיע בתוצאות החיפוש.",
    hint: "אין צורך בפעולה. העמוד ייבדק שוב בעוד שבועיים.",
    indexed: true,
    resubmit: false,
  },
  discovered: {
    label: "התגלה, טרם נסרק",
    explain: "Google יודעת שהעמוד קיים (בדרך כלל ממפת האתר) אבל עוד לא סרקה אותו.",
    hint: "לחזק קישורים פנימיים מעמודים שכבר באינדקס. האוטופילוט מוסיף אותו לבלוק „עוד דפים לגלות” ושולח אותו ל־IndexNow.",
    indexed: false,
    resubmit: true,
  },
  crawled: {
    label: "נסרק, לא נכלל באינדקס",
    explain: "Google סרקה את העמוד והחליטה בינתיים לא לכלול אותו באינדקס.",
    hint: "לבדוק שהתוכן ייחודי ומלא (לא דומה מאוד לעמוד אחר), להוסיף הסבר ודוגמאות ולקשר אליו מעמודים חזקים.",
    indexed: false,
    resubmit: true,
  },
  unknown: {
    label: "לא מוכר ל־Google",
    explain: "Google עוד לא נתקלה בכתובת הזאת בכלל.",
    hint: "לוודא שהכתובת מופיעה במפת האתר ושיש אליה קישור פנימי. האוטופילוט שולח אותה ל־IndexNow ומקשר אליה מדף הבית.",
    indexed: false,
    resubmit: true,
  },
  duplicate: {
    label: "כפילות / קנוני אחר",
    explain: "Google רואה בעמוד כפילות של עמוד אחר ובחרה כתובת קנונית אחרת.",
    hint: "לבדוק את תגית ה־canonical ואת דמיון התוכן לעמוד שנבחר. אם העמוד ייחודי – להבדיל את התוכן ואת הכותרת.",
    indexed: false,
    resubmit: false,
  },
  noindex: {
    label: "חסום ב־noindex",
    explain: "בעמוד יש הוראת noindex (תגית meta או כותרת X-Robots-Tag).",
    hint: "אם העמוד אמור להופיע בחיפוש – להסיר את noindex. אחרת – להוציא אותו ממפת האתר.",
    indexed: false,
    resubmit: false,
  },
  redirect: {
    label: "עמוד מפנה",
    explain: "הכתובת מפנה לכתובת אחרת, ולכן היא עצמה לא נכנסת לאינדקס.",
    hint: "להחליף במפת האתר ובקישורים הפנימיים את הכתובת בכתובת היעד הסופית.",
    indexed: false,
    resubmit: false,
  },
  "not-found": {
    label: "לא נמצא (404)",
    explain: "השרת החזיר 404 – העמוד לא קיים.",
    hint: "להסיר את הכתובת ממפת האתר, או להחזיר את העמוד / להוסיף הפניה קבועה.",
    indexed: false,
    resubmit: false,
  },
  "soft-404": {
    label: "404 רך",
    explain: "העמוד נטען, אבל Google חושבת שהוא ריק או דל מדי.",
    hint: "להוסיף תוכן אמיתי לעמוד, או להחזיר 404 אם אין לו תוכן.",
    indexed: false,
    resubmit: false,
  },
  blocked: {
    label: "חסום לסריקה",
    explain: "robots.txt או חסימת גישה (401/403) מונעים מ־Google לסרוק את העמוד.",
    hint: "לבדוק את robots.txt ואת ההרשאות. עמוד ציבורי חייב להיות פתוח לסריקה.",
    indexed: false,
    resubmit: false,
  },
  "server-error": {
    label: "שגיאת שרת",
    explain: "Google קיבלה שגיאת שרת (5xx) כשניסתה לסרוק.",
    hint: "לבדוק ביומני Render שהעמוד נטען בלי שגיאות. Google תנסה שוב בעצמה.",
    indexed: false,
    resubmit: false,
  },
  error: {
    label: "הבדיקה נכשלה",
    explain: "בדיקת ה־URL ב־Search Console החזירה שגיאה לכתובת הזאת.",
    hint: "האוטופילוט ינסה שוב מחר. אם זה חוזר – לבדוק שהכתובת שייכת לנכס.",
    indexed: false,
    resubmit: false,
  },
  other: {
    label: "מצב אחר",
    explain: "Google דיווחה על מצב שאינו ממופה כאן.",
    hint: "לפתוח את הכתובת בכלי בדיקת ה־URL ב־Search Console ולקרוא את הפירוט.",
    indexed: false,
    resubmit: false,
  },
  uninspected: {
    label: "טרם נבדק",
    explain: "הכתובת במפת האתר אבל האוטופילוט עוד לא בדק אותה.",
    hint: "אין צורך בפעולה: עד 1,200 כתובות נבדקות בכל יום.",
    indexed: false,
    resubmit: false,
  },
};

/** Classifies Google's verdict + coverageState (English, languageCode en-US) into a state key. */
export function classifyState(verdict: string | null | undefined, coverage: string | null | undefined): StateKey {
  if (!verdict && !coverage) return "uninspected";
  if (verdict === "ERROR") return "error";
  const c = (coverage ?? "").toLowerCase();
  if (verdict === "PASS" || /^(submitted and indexed|indexed, not submitted)/u.test(c)) return "indexed";
  if (c.includes("discovered")) return "discovered";
  if (c.includes("crawled")) return "crawled";
  if (c.includes("unknown to google")) return "unknown";
  if (c.includes("noindex")) return "noindex";
  if (c.includes("soft 404")) return "soft-404";
  if (c.includes("not found") || c.includes("404")) return "not-found";
  if (c.includes("redirect")) return "redirect";
  if (c.includes("duplicate") || c.includes("canonical")) return "duplicate";
  if (c.includes("robots.txt") || c.includes("blocked") || c.includes("unauthorized") || c.includes("forbidden")) return "blocked";
  if (c.includes("server error") || c.includes("5xx")) return "server-error";
  return "other";
}

export const hintFor = (verdict: string | null | undefined, coverage: string | null | undefined) => STATE_INFO[classifyState(verdict, coverage)];

// --- Prioritisation -----------------------------------------------------------------------------

export type KnownRow = { url: string; verdict: string | null; inspectedAt: Date | null };

/**
 * Which sitemap URLs to inspect next, in order:
 *  1. never inspected (sitemap order);
 *  2. not indexed, oldest inspection first (not ones already inspected today);
 *  3. indexed, last inspected more than 14 days ago, oldest first.
 */
export function prioritise(sitemap: string[], rows: Map<string, KnownRow> | KnownRow[], now: number, limit: number): string[] {
  const known = rows instanceof Map ? rows : new Map(rows.map((r) => [r.url, r]));
  const today = startOfDay(now);
  const never: string[] = [];
  const notIndexed: [string, number][] = [];
  const stale: [string, number][] = [];
  for (const url of new Set(sitemap)) {
    const row = known.get(url);
    const at = row?.inspectedAt ? +row.inspectedAt : NaN;
    if (!row || !Number.isFinite(at)) never.push(url);
    else if (row.verdict !== "PASS") {
      if (at < today) notIndexed.push([url, at]);
    } else if (now - at > RECHECK_INDEXED_MS) stale.push([url, at]);
  }
  const byAge = (a: [string, number], b: [string, number]) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1);
  return [...never, ...notIndexed.sort(byAge).map(([u]) => u), ...stale.sort(byAge).map(([u]) => u)].slice(0, Math.max(0, limit));
}

/** Google's quota / rate-limit answers end the day's run cleanly. */
export function isQuotaError(error: unknown): boolean {
  const e = error as { status?: unknown; message?: unknown } | null;
  if (!e || typeof e !== "object") return false;
  if (e.status === 429) return true;
  return e.status === 403 && typeof e.message === "string" && /quota|rate limit|exhausted/iu.test(e.message);
}
/** Network trouble or Google 5xx: stop this cycle without recording anything. */
export const isTransientError = (error: unknown) => {
  const s = (error as { status?: unknown } | null)?.status;
  return typeof s !== "number" || s === 0 || s >= 500;
};

export type InspectOutcome<T> = { url: string; ok: true; value: T } | { url: string; ok: false; error: unknown };
export type InspectRun<T> = { results: InspectOutcome<T>[]; stopped: null | "quota" | "transient"; stopError?: unknown };

/**
 * Inspects URLs with low concurrency and a pause between calls. Stops cleanly (no new calls) on a
 * quota/429 answer, or after 3 transient errors in a row. Permanent per-URL errors are returned.
 */
export async function runInspections<T>(
  urls: string[],
  inspect: (url: string) => Promise<T>,
  options: { concurrency?: number; pauseMs?: number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<InspectRun<T>> {
  const concurrency = Math.max(1, Math.min(options.concurrency ?? 2, 5));
  const pause = options.pauseMs ?? 500;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const run: InspectRun<T> = { results: [], stopped: null };
  let next = 0;
  let transientStreak = 0;
  const worker = async () => {
    while (!run.stopped && next < urls.length) {
      const url = urls[next++];
      try {
        const value = await inspect(url);
        transientStreak = 0;
        run.results.push({ url, ok: true, value });
      } catch (error) {
        if (isQuotaError(error)) {
          run.stopped = "quota";
          run.stopError = error;
          break;
        }
        if (isTransientError(error)) {
          if (++transientStreak >= 3) {
            run.stopped ??= "transient";
            run.stopError ??= error;
            break;
          }
          continue;
        }
        transientStreak = 0;
        run.results.push({ url, ok: false, error });
      }
      if (pause > 0 && !run.stopped) await sleep(pause);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return run;
}

// --- IndexNow throttle ----------------------------------------------------------------------------

export type IndexNowCandidate = { url: string; verdict: string | null; coverageState: string | null; lastIndexnowAt: Date | null };

/** Not indexed (Discovered / Unknown / Crawled-not-indexed) and not sent in the last 7 days. */
export function indexNowDue(row: IndexNowCandidate, now: number): boolean {
  if (!STATE_INFO[classifyState(row.verdict, row.coverageState)].resubmit) return false;
  return !row.lastIndexnowAt || now - +row.lastIndexnowAt >= INDEXNOW_EVERY_MS;
}

// --- Canonical conflicts ----------------------------------------------------------------------------

const normal = (u: string) => {
  const url = URL.canParse(u) ? new URL(u) : null;
  if (!url) return u.trim();
  return (url.origin.toLowerCase() + url.pathname.replace(/\/+$/u, "") + url.search).toLowerCase();
};

/** True when Google chose a canonical different from the declared one (trailing-slash/case-insensitive). */
export function canonicalConflict(row: { googleCanonical: string | null | undefined; userCanonical: string | null | undefined }): boolean {
  if (!row.googleCanonical || !row.userCanonical) return false;
  return normal(row.googleCanonical) !== normal(row.userCanonical);
}

export function canonicalHint(row: { url: string; googleCanonical: string; userCanonical: string }): string {
  if (normal(row.userCanonical) !== normal(row.url))
    return "הכתובת מצהירה על canonical לעמוד אחר. אם העמוד עצמו אמור להופיע בחיפוש – לתקן את ה־canonical שלו לכתובת שלו.";
  return "Google בחרה עמוד אחר כקנוני. כדאי להבדיל את התוכן והכותרת מהעמוד שנבחר, לקשר פנימית לכתובת הנכונה ולוודא שרק היא במפת האתר.";
}

// --- Snapshot ----------------------------------------------------------------------------------------

export type SectionCounts = {
  total: number;
  inspected: number;
  indexed: number;
  // Earlier snapshots have section totals only.
  states?: Partial<Record<StateKey, number>>;
};
export type Snapshot = {
  date: string;
  totalUrls: number;
  inspected: number;
  indexed: number;
  byState: Partial<Record<StateKey, number>>;
  bySection: Record<Section, SectionCounts>;
};

/** Counts for the URLs that are in the live sitemap today (URLs not yet inspected count as "uninspected"). */
export function aggregateSnapshot(
  sitemap: string[],
  rows: Map<string, { verdict: string | null; coverageState: string | null }> | { url: string; verdict: string | null; coverageState: string | null }[],
  now: number,
): Snapshot {
  const known = rows instanceof Map ? rows : new Map(rows.map((r) => [r.url, r]));
  const bySection = Object.fromEntries(SECTIONS.map((s) => [s, { total: 0, inspected: 0, indexed: 0 }])) as Record<Section, SectionCounts>;
  const byState: Partial<Record<StateKey, number>> = {};
  let inspected = 0;
  let indexed = 0;
  const unique = [...new Set(sitemap)];
  for (const url of unique) {
    const row = known.get(url);
    const state = row ? classifyState(row.verdict, row.coverageState) : "uninspected";
    const section = bySection[sectionOf(url)];
    byState[state] = (byState[state] ?? 0) + 1;
    const states = section.states ??= {};
    states[state] = (states[state] ?? 0) + 1;
    section.total++;
    if (state !== "uninspected") {
      section.inspected++;
      inspected++;
    }
    if (STATE_INFO[state].indexed) {
      section.indexed++;
      indexed++;
    }
  }
  return { date: dayKey(now), totalUrls: unique.length, inspected, indexed, byState, bySection };
}

// --- Discovery block -----------------------------------------------------------------------------------

export type DiscoveryRow = { path: string; section: string };
export type DiscoveryLink = { href: string; title: string; section: (typeof DISCOVERY_SECTIONS)[number] };
const DISCOVERY_PATH = /^\/(learn|tools|worksheets)\/([a-z0-9][a-z0-9-]{0,120})$/u;

/**
 * Up to 12 not-yet-indexed pages with their real titles, rotated by date: each section's list is
 * shifted by a day-dependent offset, then sections alternate. Same date → same list.
 */
export function selectDiscovery(
  rows: DiscoveryRow[],
  date: string,
  titleOf: (section: DiscoveryLink["section"], slug: string) => string | undefined,
  limit = DISCOVERY_LIMIT,
): DiscoveryLink[] {
  const pools = new Map<DiscoveryLink["section"], DiscoveryLink[]>(DISCOVERY_SECTIONS.map((s) => [s, []]));
  const seen = new Set<string>();
  for (const row of rows) {
    const m = DISCOVERY_PATH.exec(row.path);
    if (!m || seen.has(row.path)) continue;
    const section = m[1] as DiscoveryLink["section"];
    const title = titleOf(section, m[2])?.trim();
    if (!title) continue;
    seen.add(row.path);
    pools.get(section)!.push({ href: row.path, title, section });
  }
  const day = Math.floor(Date.parse(date + "T00:00:00Z") / DAY) || 0;
  const per = Math.max(1, Math.ceil(limit / DISCOVERY_SECTIONS.length));
  const rotated = [...pools.values()]
    .filter((p) => p.length)
    .map((p) => {
      p.sort((a, b) => (a.href < b.href ? -1 : 1));
      const offset = (day * per) % p.length;
      return p.slice(offset).concat(p.slice(0, offset));
    });
  const picked: DiscoveryLink[] = [];
  for (let i = 0; picked.length < limit && rotated.some((p) => i < p.length); i++)
    for (const p of rotated) if (i < p.length && picked.length < limit) picked.push(p[i]);
  return picked;
}

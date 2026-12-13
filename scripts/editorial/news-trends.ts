import { bounded, parseFeed } from "./discovery";
import { restricted } from "../../src/lib/growth/news-window";

const feed = "https://trends.google.com/trending/rss?geo=IL";
const normalize = (s: string) => s.normalize("NFKC").toLowerCase()
  .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c7\u064b-\u065f'’״"]/gu, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const generic = new Set(["היום", "ישראל", "חדשות", "חינוך", "משרד", "לימודים", "בית ספר", "school", "education", "news", "today"]);

// Treat feed text solely as a ranking hint. Never follow its links, copy
// search phrases to a story or send them to the model.
export function recentPhrases(xml: string, now: Date) {
  const phrases = new Set<string>();
  for (const item of parseFeed(xml).items.slice(0, 50)) {
    if (typeof item?.title !== "string" || item.title.length > 96 || typeof item.pubDate !== "string") continue;
    const age = +now - Date.parse(item.pubDate);
    const term = normalize(item.title);
    if (!(age >= 0 && age < 86400000) || restricted.test(term) || generic.has(term)) continue;
    if (term.length >= 4 && /\p{L}/u.test(term) && term.split(" ").length <= 8) phrases.add(term);
  }
  return [...phrases];
}
export function trendScore(title: string, terms: string[]) {
  const headline = " " + normalize(title) + " ";
  return terms.reduce((best, term) => headline.includes(" " + term + " ")
    ? Math.max(best, term.includes(" ") ? 2 : 1) : best, 0);
}

export function trendReader(fetcher = fetch) {
  let cache: { until: number; terms: string[] } | undefined;
  return async (now: Date) => {
    if (cache && +now < cache.until) return cache.terms;
    let terms: string[] = [];
    try {
      const response = await fetcher(feed, {
        signal: AbortSignal.timeout(6000), redirect: "error",
        headers: { "User-Agent": "KitaAlef-Editorial (+https://kitaalef.com/news/editorial)" },
      });
      if (!response.ok || !response.body) throw new Error();
      terms = recentPhrases(await bounded(response), now);
      console.info("News trends IL", terms.length, "usable phrases");
    } catch {
      console.warn("News trends unavailable, using editorial priority");
    }
    cache = { terms, until: +now + 30 * 60000 };
    return terms;
  };
}

import type { ExampleSummary } from "./worked-examples";

type Groups = NonNullable<ExampleSummary>["rows"];

// Match a pasted public lesson link locally, without following it or logging the query.
export function gapSearchKey(text: string) {
  return text.trim().toLowerCase()
    .replace(/^(?:https?:\/\/(?:www\.)?kitaalef\.com)?\/learn\/([^/?#]+)\/?(?:[?#].*)?$/, "/learn/$1")
    .replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u064b-\u065f\u0670\u200e\u200f\u2066-\u2069]/g, "")
    .replace(/\s+/g, " ");
}

export function matchingGaps(rows: Groups, query: string): Groups {
  if (!query) return rows;
  return rows.flatMap(row => {
    const gaps = row.gaps.filter(({title, slug}) =>
      query.startsWith("/learn/") ? "/learn/" + slug === query
        : gapSearchKey(title).includes(query) || slug.toLowerCase().includes(query));
    return gaps.length ? [{ ...row, gaps }] : [];
  });
}

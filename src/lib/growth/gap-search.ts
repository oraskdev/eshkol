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

// Count complete groups before narrowing the list to matching lesson titles.
export function coverageGroups(rows: Groups) {
  return [
    { key: "missing", label: "כל הקבוצות עם חוסרים", rows: rows.filter(r => r.missing > 0) },
    { key: "none", label: "ללא דוגמאות", rows: rows.filter(r => r.worked === 0) },
    { key: "partial", label: "כיסוי חלקי", rows: rows.filter(r => r.worked > 0 && r.missing > 0) },
    { key: "complete", label: "כיסוי מלא", rows: rows.filter(r => r.missing === 0) },
    { key: "all", label: "כל הקבוצות", rows },
  ];
}

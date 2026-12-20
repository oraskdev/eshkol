import type { Center } from "../learning/catalog";

// Only parameters that select content change the indexing policy. Tracking
// parameters must not turn a clean page of results into a filtered search.
const subjects = ["q", "band", "subject"] as const;
export const catalogFilters = {
  "/learn": [...subjects, "level", "kind"],
  "/worksheets": [...subjects, "level"],
  "/parents": subjects,
  "/teachers": subjects,
  "/students": subjects,
  "/kindergarten": subjects,
  "/psychometric": subjects,
  "/bagrut": subjects,
  "/ai-helper": subjects,
  "/calendars": ["q", "on", "through", "institution"],
  "/calculators": ["q"],
  "/tools": ["q"],
  "/games": [],
  "/magazine": ["q"],
  "/magazine/category/:category": ["q"],
  "/news": ["q"],
} as const satisfies Record<`/${Center}` | "/magazine" | "/magazine/category/:category" | "/news", readonly string[]>;

export type Filters = Record<string, string | string[] | undefined>;
export function isCatalogSearch(path: string, filters: Filters) {
  const pattern = path.startsWith("/magazine/category/") ? "/magazine/category/:category" : path;
  return Object.hasOwn(catalogFilters, pattern) &&
    catalogFilters[pattern as keyof typeof catalogFilters].some(key => filters[key] !== undefined);
}

export function firstQuery(q: Filters["q"]) {
  return Array.isArray(q) ? q[0] : q;
}

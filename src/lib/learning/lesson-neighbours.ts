import type { Resource } from "./catalog";

const sorting = ["bubble-sort-comparisons-count", "selection-sort-swaps", "insertion-sort-hand"];

// Only use the current public catalogue. It can change independently of deployments.
// The previous and next slugs form a connected loop even when a group has many pages.
export function lessonNeighbours(current: Resource, catalogue: readonly Resource[]): Resource[] {
  if (!current.band || current.band === "גן" || !current.subject) return [];
  const group = new Map<string, Resource>();
  for (const item of catalogue) {
    if (item.subject === current.subject && item.band === current.band &&
        (item.lang ?? "he") === (current.lang ?? "he")) group.set(item.slug, item);
  }
  const ids = Array.from(group.keys()).sort();
  const i = ids.indexOf(current.slug);
  if (i < 0 || ids.length < 2) return [];
  const choices = new Set([
    ...(sorting.includes(current.slug) ? sorting : []),
    ids[(i + 1) % ids.length],
    ids[(i + ids.length - 1) % ids.length],
  ]);
  choices.delete(current.slug);
  return Array.from(choices).flatMap(slug => group.get(slug) ?? []);
}

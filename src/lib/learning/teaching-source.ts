import sources from "./teaching-sources.json";

export function findTeachingSource(slug: string, topic?: string) {
  return sources.find(
    // A worksheet may use a narrower age standard than its parent lesson.
    (s) => s.sheets.includes(slug) ||
      (!s.worksheetsOnly && (s.lesson === slug || s.lesson === topic)),
  );
}

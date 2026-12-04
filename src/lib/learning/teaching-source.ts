import sources from "./teaching-sources.json";

export function findTeachingSource(slug: string, topic?: string) {
  return sources.find(
    (s) => s.lesson === slug || s.lesson === topic || s.sheets.includes(slug),
  );
}

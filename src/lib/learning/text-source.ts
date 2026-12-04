import sources from "./text-sources.json";

export function findTextSource(slug: string, topic?: string) {
  return sources.find(
    (s) =>
      s.lesson === (topic ?? slug) ||
      s.sheets.includes(slug) ||
      s.lesson === slug,
  );
}

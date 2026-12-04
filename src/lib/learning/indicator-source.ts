import sources from "./indicator-sources.json";
export function findIndicatorSource(slug: string) {
  return sources.find(
    (source) => source.lesson === slug || source.sheets.includes(slug),
  );
}

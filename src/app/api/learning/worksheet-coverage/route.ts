import {
  worksheetEntries,
  worksheetOptions,
  worksheetSourcesForBand,
  matchWorksheet,
} from "@/lib/learning/worksheet-filters";
import { allResources } from "@/lib/learning/catalog";
import { grades } from "@/lib/learning/search";
export const dynamic = "force-dynamic";
export function GET() {
  const lessons = allResources();
  const entries = worksheetEntries(undefined, lessons);
  const options = worksheetOptions(entries);
  const cohorts = [...new Set([...grades, ...options.bands.filter((b) => b.startsWith("גן ") || b === "אקדמיה")])];
  const eligibleSubjectsByBand = Object.fromEntries(cohorts.map((band) => [
    band, [...worksheetSourcesForBand(entries, lessons, band).keys()].sort((a,b) => a.localeCompare(b,"he")),
  ]));
  const cells = Object.entries(eligibleSubjectsByBand).flatMap(([band, subjects]) =>
    subjects.flatMap((subject) => options.levels.map((level) => ({
      band, subject, level,
      count: new Set(entries.filter((row) => matchWorksheet(row, {band, subject, level})).map((row) => row.slug)).size,
    }))),
  );
  const satisfied = cells.filter((cell) => cell.count >= 10).length;
  return Response.json(
    {
      minimum: 10,
      ...options,
      coveragePolicy: "age-matched-source-v1",
      eligibleSubjectsByBand,
      eligiblePairCount: Object.values(eligibleSubjectsByBand).reduce((n, values) => n + values.length, 0),
      eligibleCoverage: { total: cells.length, satisfied, remaining: cells.length - satisfied, empty: cells.filter((cell) => cell.count === 0).length },
      note: "Unmapped combinations require curriculum assessment; do not count them as completed or create worksheets for them automatically.",
      worksheets: entries.map(({ slug, band, subjects, levels }) => ({
        slug,
        band,
        subjects,
        levels,
      })),
    },
    {
      headers: {
        "X-Robots-Tag": "noindex",
        "Cache-Control": "public, max-age=60",
      },
    },
  );
}

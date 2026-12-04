import {
  worksheetEntries,
  worksheetOptions,
} from "@/lib/learning/worksheet-filters";
export const dynamic = "force-dynamic";
export function GET() {
  const entries = worksheetEntries();
  return Response.json(
    {
      minimum: 10,
      ...worksheetOptions(entries),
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

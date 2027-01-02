import type { Resource } from "../learning/catalog";
import { explanations } from "../learning/explanations";

type Lesson = Pick<Resource, "slug" | "title" | "band" | "subject" | "lang">;
type Row = {
  band: string;
  subject: string;
  lang: "he" | "ar" | "ru";
  total: number;
  worked: number;
  missing: number;
  sample: string;
  gaps: Pick<Lesson, "slug" | "title">[];
};

export function workedExamples(lessons: readonly Lesson[]) {
  const seen = new Map<string, string>();
  const groups = new Map<string, Row>();
  let worked = 0;
  for (const {slug, title, subject, band, lang = "he"} of lessons) {
    const key = JSON.stringify([subject, band, lang]);
    if (seen.has(slug)) {
      if (seen.get(slug) !== key) return null;
      continue;
    }
    seen.set(slug, key);
    const row: Row = groups.get(key) ?? { band, subject, lang, total: 0, worked: 0, missing: 0, sample: slug, gaps: [] };
    row.total++;
    if (Object.hasOwn(explanations, slug)) {
      row.worked++;
      worked++;
    } else {
      if (!row.missing || slug < row.sample) row.sample = slug;
      row.gaps.push({ slug, title });
      row.missing++;
    }
    groups.set(key, row);
  }
  if (!seen.size) return null;
  const rows = [...groups.values()].sort((a,b) =>
    b.missing - a.missing || a.subject.localeCompare(b.subject,"he") ||
    a.band.localeCompare(b.band,"he") || a.lang.localeCompare(b.lang));
  return { total: seen.size, worked, missing: seen.size - worked, rows };
}

export type ExampleSummary = ReturnType<typeof workedExamples>;

export function exampleRows(summary: NonNullable<ExampleSummary>) {
  return [
    ["subject", "published_band", "language", "lessons", "worked_example", "missing_example", "sample_path"],
    ...summary.rows.map(r => [r.subject, r.band, r.lang, r.total, r.worked, r.missing, "/learn/" + r.sample]),
  ];
}

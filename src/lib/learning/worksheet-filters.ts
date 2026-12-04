import subjectParents from "./worksheet-subject-parents.json";
import facets from "./catalogue-facets.json";
import { allResources, type Resource } from "./catalog";
import type { Worksheet } from "./editorial-supplement";
import { matchesLearningBand, normalizeSearch } from "./search";
import { allWorksheets } from "./worksheet-catalog";

// Broader disciplines are one-way. A mathematics paper never inherits every maths specialty.
function withBroaderSubjects(specific: string[]) {
  const labels = new Set(specific);
  for (const label of labels)
    for (const parent of subjectParents[label as keyof typeof subjectParents] ??
      [])
      labels.add(parent);
  return [...labels];
}
export type Selection = {
  band?: string;
  subject?: string;
  level?: string;
  q?: string;
};
export function worksheetEntries(
  papers = allWorksheets(),
  lessons: Resource[] = allResources(),
) {
  const topics = new Map(lessons.map((r) => [r.slug, r.subject]));
  return papers.map((w) => ({
    slug: w.slug,
    title: w.title,
    intro: w.intro,
    band: w.band,
    method: w.method,
    subjects: withBroaderSubjects(
      w.subjects ?? [topics.get(w.topic) ?? ""].filter(Boolean),
    ),
    levels: w.stages?.map((stage) => stage.level) ?? [w.level],
  }));
}
export type WorksheetEntry = ReturnType<typeof worksheetEntries>[number];
export function worksheetOptions(entries: WorksheetEntry[]) {
  const union = (values: string[]) => [...new Set(values.filter(Boolean))];
  return {
    bands: union([...facets.bands, ...entries.map((w) => w.band)]),
    subjects: union([
      ...facets.subjects.map((s) => s.label),
      ...allResources().map((r) => r.subject),
      ...entries.flatMap((w) => w.subjects),
    ]).sort((a, b) => a.localeCompare(b, "he")),
    levels: union([...facets.levels, ...entries.flatMap((w) => w.levels)]),
  };
}
export function matchWorksheet(
  w: WorksheetEntry,
  { band, subject, level, q }: Selection,
) {
  return (
    matchesLearningBand(w.band, band) &&
    (!subject || w.subjects.includes(subject)) &&
    (!level || w.levels.includes(level)) &&
    (!q ||
      normalizeSearch(q)
        .split(" ")
        .every((term) =>
          normalizeSearch(
            [w.title, w.intro, w.method, w.band, ...w.subjects].join(" "),
          ).includes(term),
        ))
  );
}

import { ageReviewLabel, reviewedWorksheetBand } from "./worksheet-age-review";
import subjectParents from "./worksheet-subject-parents.json";
import facets from "./catalogue-facets.json";
import { allResources, type Resource } from "./catalog";
import type { Worksheet } from "./editorial-supplement";
import { matchesLearningBand, normalizeSearch } from "./search";
import { allWorksheets } from "./worksheet-catalog";
import { textLang } from "../i18n/config";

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
    band: reviewedWorksheetBand(w),
    method: w.method,
    topic: w.topic,
    sample: w.stages?.[0]?.prompt ?? w.preview,
    subjects: withBroaderSubjects(
      w.subjects ?? [topics.get(w.topic) ?? ""].filter(Boolean),
    ),
    levels: w.stages?.map((stage) => stage.level) ?? [w.level],
    /** Sheet language when not Hebrew; older Arabic sheets are recognised by their title. */
    lang: w.lang ?? (/[ء-ي]/.test(w.title) ? ("ar" as const) : textLang(w.title)),
  }));
}
export type WorksheetEntry = ReturnType<typeof worksheetEntries>[number];
// Conservative, evidence-based applicability. Never turn the entire facet
// vocabulary into a curriculum for each age. Unmapped pairs need editorial
// assessment; absence of evidence is not a declaration that a subject is banned.
export function subjectAppropriateForBand(subject: string, band?: string) {
  if (!band || band === "אקדמיה") return true;
  if (/(אקדמי|אקדמיה|סטודנטים|שיטות נומריות)/u.test(subject)) return false;
  const advanced = /(אלגברה לינ[אי]רית|חדו[״"'׳]?א|טריגונומטריה|מתמטיקה לבגרות|פסיכומטרי|תורת הגרפים|חיפוש בינארי)/u.test(subject);
  if (advanced && !["י", "יא", "יב"].some((grade) => matchesLearningBand(band, grade))) return false;
  if (!band.startsWith("גן")) return true;
  return !/(אלגברה|חדו[״"'׳]?א|טריגונומטריה|אקדמי|בגרות|פסיכומטרי|שיטות מחקר|תורת הגרפים|תורת המספרים|שיטות נומריות|חיפוש בינארי|משוואות|סטטיסטיקה|פיזיקה|כימיה)/u.test(subject);
}
export function worksheetSubjectsForBand(
  entries: WorksheetEntry[],
  band: string,
  lessons: Resource[] = allResources(),
) {
  if (!band) return worksheetOptions(entries).subjects;
  const subjects = new Set<string>();
  for (const entry of entries)
    if (matchesLearningBand(entry.band, band))
      for (const subject of entry.subjects)
        if (subjectAppropriateForBand(subject, band)) subjects.add(subject);
  for (const lesson of lessons)
    if (matchesLearningBand(lesson.band, band))
      for (const subject of withBroaderSubjects([lesson.subject]))
        if (subjectAppropriateForBand(subject, band)) subjects.add(subject);
  return [...subjects].sort((a, b) => a.localeCompare(b, "he"));
}

// Only use a source that actually teaches the selected age. A specialist
// label may inherit evidence from an existing paper, but never from a
// different-age lesson picked solely because it has the same subject.
export function worksheetSourcesForBand(
  entries: WorksheetEntry[],
  lessons: Resource[],
  band: string,
) {
  const candidates = new Map<string, Resource>();
  const bySlug = new Map(lessons.map((r) => [r.slug, r]));
  function add(subject: string, lesson: Resource) {
    if (subjectAppropriateForBand(subject, band) &&
        matchesLearningBand(lesson.band, band) && !candidates.has(subject))
      candidates.set(subject, lesson);
  }
  for (const lesson of lessons)
    if (matchesLearningBand(lesson.band, band))
      for (const subject of withBroaderSubjects([lesson.subject])) add(subject, lesson);
  for (const row of entries) {
    if (!matchesLearningBand(row.band, band)) continue;
    const lesson = bySlug.get(row.topic);
    if (lesson) for (const subject of row.subjects) add(subject, lesson);
  }
  return candidates;
}
export function worksheetOptions(entries: WorksheetEntry[]) {
  const union = (values: string[]) => [...new Set(values.filter(Boolean))];
  return {
    bands: union([...facets.bands, ...entries.map((w) => w.band)]).filter((b) => b !== ageReviewLabel),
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
    (!subject || subjectAppropriateForBand(subject, band)) &&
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

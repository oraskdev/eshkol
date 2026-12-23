import review from "./editorial-lesson-corrections.json";

// Age and subject corrections for lessons published from the editorial database.
// The automated pipeline that wrote those lessons sometimes labelled them for the wrong age
// (a research-methods lesson filed under ages 2 to 3) or invented a one-off subject that is
// really a lesson title. Each entry was reviewed by hand against the lesson text; the reason is
// kept next to the correction. Public URLs do not change: only where the lesson is listed.
type Correction = { band?: string; subject?: string; reason: string };
const corrections = review as Record<string, Correction>;

type Labelled = { slug: string; band: string; subject: string };

/** The lesson with its reviewed age band and subject, or the lesson itself when it was not corrected. */
export function reviewedLesson<T extends Labelled>(lesson: T): T {
  const fix = corrections[lesson.slug];
  if (!fix) return lesson;
  return { ...lesson, band: fix.band ?? lesson.band, subject: fix.subject ?? lesson.subject };
}

/**
 * A worksheet that belongs to a corrected lesson follows it: a sheet that carried the lesson's old
 * band or subject gets the corrected one. A sheet with its own, different band or subject is left alone.
 */
export function reviewedLessonSheet<S extends { band: string; subjects?: string[] }>(sheet: S, before: Labelled, after: Labelled): S {
  if (before === after) return sheet;
  const band = sheet.band === before.band ? after.band : sheet.band;
  const subjects = sheet.subjects?.map((s) => (s === before.subject ? after.subject : s));
  return band === sheet.band && (!subjects || subjects.every((s, i) => s === sheet.subjects![i])) ? sheet : { ...sheet, band, ...(subjects ? { subjects } : {}) };
}

export const correctedLessonCount = Object.keys(corrections).length;

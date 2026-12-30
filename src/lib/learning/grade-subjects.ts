import { worksheetEntries, matchWorksheet } from "./worksheet-filters";
import { GRADE_PAGES, GRADE_SUBJECTS, MIN_SUBJECT_SHEETS, gradePath } from "./grade-pages";

// Arabic-language worksheets belong on the Arabic subject page only; Russian ones never appear
// on the Hebrew grade pages (they are listed on the Russian hub).
export function gradeSubjectSheets(band: string, label: string, entries = worksheetEntries()) {
  return entries.filter(
    (w) =>
      (!w.lang || (w.lang === "ar" && label === "ערבית")) &&
      w.subjects.includes(label) &&
      matchWorksheet(w, { band }),
  );
}
export function gradeSubjectPages() {
  const entries = worksheetEntries();
  return GRADE_PAGES.flatMap((g) =>
    GRADE_SUBJECTS.filter((s) =>
      (!("grades" in s) || s.grades.some(grade => grade === g.slug)) &&
      gradeSubjectSheets(g.band, s.label, entries).length >= MIN_SUBJECT_SHEETS
    ).map((s) => ({
      grade: g,
      subject: s,
      path: gradePath(g) + "/" + s.slug,
    })),
  );
}

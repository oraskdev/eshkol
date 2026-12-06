import { worksheetEntries, matchWorksheet } from "./worksheet-filters";
import { GRADE_PAGES, GRADE_SUBJECTS, MIN_SUBJECT_SHEETS, gradePath } from "./grade-pages";

const hebrewSheet = (title: string) => !/[ء-ي]/.test(title);
// Arabic-language worksheets belong on the Arabic subject page only.
export function gradeSubjectSheets(band: string, label: string) {
  return worksheetEntries().filter(
    (w) =>
      (label === "ערבית" || hebrewSheet(w.title)) &&
      w.subjects.includes(label) &&
      matchWorksheet(w, { band }),
  );
}
export function gradeSubjectPages() {
  return GRADE_PAGES.flatMap((g) =>
    GRADE_SUBJECTS.filter((s) => gradeSubjectSheets(g.band, s.label).length >= MIN_SUBJECT_SHEETS).map((s) => ({
      grade: g,
      subject: s,
      path: gradePath(g) + "/" + s.slug,
    })),
  );
}

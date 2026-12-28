import { allResources } from "./catalog";
import { allWorksheets } from "./worksheet-catalog";

/** Lessons and worksheets written in Russian, for the Russian hub (/russian). */
export function russianMaterials(lessons = allResources(), sheets = allWorksheets()) {
  return {
    lessons: lessons.filter((r) => r.lang === "ru"),
    sheets: sheets.filter((w) => w.lang === "ru"),
  };
}

/** Keep age labels in the catalog language. Translate them only for display. */
export function groupRussianLessons(lessons: ReturnType<typeof russianMaterials>["lessons"]) {
  const preschool: typeof lessons = [];
  const school: typeof lessons = [];
  for (const lesson of lessons) {
    if (/^גן(?: |$)/u.test(lesson.band)) preschool.push(lesson);
    else school.push(lesson);
  }
  return { preschool, school };
}

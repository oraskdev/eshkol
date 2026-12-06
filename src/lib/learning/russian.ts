import { allResources } from "./catalog";
import { allWorksheets } from "./worksheet-catalog";

/** Lessons and worksheets written in Russian, for the Russian hub (/russian). */
export function russianMaterials(lessons = allResources(), sheets = allWorksheets()) {
  return {
    lessons: lessons.filter((r) => r.lang === "ru"),
    sheets: sheets.filter((w) => w.lang === "ru"),
  };
}

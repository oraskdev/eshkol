// Dictionaries keyed by the Hebrew source text. Add one file pair per area of the site.
import type { Dict } from "../config";
import chromeAr from "./chrome.ar.json";
import chromeEn from "./chrome.en.json";
import editorialAr from "./editorial.ar.json";
import editorialEn from "./editorial.en.json";
import homeAr from "./home.ar.json";
import homeEn from "./home.en.json";
import lessonAr from "./lesson.ar.json";
import lessonEn from "./lesson.en.json";
import libraryAr from "./library.ar.json";
import libraryEn from "./library.en.json";
import subjectsAr from "./subjects.ar.json";
import subjectsEn from "./subjects.en.json";
import worksheetsAr from "./worksheets.ar.json";
import worksheetsEn from "./worksheets.en.json";

/** Strings client components need (shipped with every page): see ./chrome.ts. */
export { CHROME_AR, CHROME_EN } from "./chrome";
/** Everything, for server rendering. */
export const ALL_AR: Dict = { ...chromeAr, ...homeAr, ...subjectsAr, ...lessonAr, ...libraryAr, ...worksheetsAr, ...editorialAr };
export const ALL_EN: Dict = { ...chromeEn, ...homeEn, ...subjectsEn, ...lessonEn, ...libraryEn, ...worksheetsEn, ...editorialEn };

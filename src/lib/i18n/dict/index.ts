// Dictionaries keyed by the Hebrew source text. Add one file pair per area of the site.
import type { Dict } from "../config";
import chromeAr from "./chrome.ar.json";
import chromeEn from "./chrome.en.json";
import homeAr from "./home.ar.json";
import homeEn from "./home.en.json";
import lessonAr from "./lesson.ar.json";
import lessonEn from "./lesson.en.json";
import subjectsAr from "./subjects.ar.json";
import subjectsEn from "./subjects.en.json";
import worksheetsAr from "./worksheets.ar.json";
import worksheetsEn from "./worksheets.en.json";

/** Strings client components need: shipped with every page. Keep this small. */
export const CHROME_AR: Dict = chromeAr;
export const CHROME_EN: Dict = chromeEn;
/** Everything, for server rendering. */
export const ALL_AR: Dict = { ...chromeAr, ...homeAr, ...subjectsAr, ...lessonAr, ...worksheetsAr };
export const ALL_EN: Dict = { ...chromeEn, ...homeEn, ...subjectsEn, ...lessonEn, ...worksheetsEn };

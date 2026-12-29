// Dictionaries keyed by the Hebrew source text. Add one file pair per area of the site.
import type { Dict } from "../config";
import chromeAr from "./chrome.ar.json";
import chromeEn from "./chrome.en.json";
import chromeRu from "./chrome.ru.json";
import editorialAr from "./editorial.ar.json";
import editorialEn from "./editorial.en.json";
import editorialRu from "./editorial.ru.json";
import homeAr from "./home.ar.json";
import homeEn from "./home.en.json";
import homeRu from "./home.ru.json";
import lessonAr from "./lesson.ar.json";
import lessonEn from "./lesson.en.json";
import lessonRu from "./lesson.ru.json";
import libraryAr from "./library.ar.json";
import libraryEn from "./library.en.json";
import libraryRu from "./library.ru.json";
import olimAr from "./olim.ar.json";
import olimEn from "./olim.en.json";
import olimRu from "./olim.ru.json";
import tutorsAr from "./tutors.ar.json";
import tutorsEn from "./tutors.en.json";
import tutorsRu from "./tutors.ru.json";
import subjectsAr from "./subjects.ar.json";
import subjectsEn from "./subjects.en.json";
import subjectsRu from "./subjects.ru.json";
import siteAr from "./site.ar.json";
import siteEn from "./site.en.json";
import siteRu from "./site.ru.json";
import accountAr from "./account.ar.json";
import accountEn from "./account.en.json";
import accountRu from "./account.ru.json";
import worksheetsAr from "./worksheets.ar.json";
import worksheetsEn from "./worksheets.en.json";
import worksheetsRu from "./worksheets.ru.json";

/** Strings client components need (shipped with every page): see ./chrome.ts. */
export { CHROME_AR, CHROME_EN, CHROME_RU } from "./chrome";
/** Everything, for server rendering. */
export const ALL_AR: Dict = { ...chromeAr, ...homeAr, ...subjectsAr, ...lessonAr, ...libraryAr, ...worksheetsAr, ...editorialAr, ...olimAr, ...tutorsAr, ...accountAr, ...siteAr };
export const ALL_EN: Dict = { ...chromeEn, ...homeEn, ...subjectsEn, ...lessonEn, ...libraryEn, ...worksheetsEn, ...editorialEn, ...olimEn, ...tutorsEn, ...accountEn, ...siteEn };
export const ALL_RU: Dict = { ...chromeRu, ...homeRu, ...subjectsRu, ...lessonRu, ...libraryRu, ...worksheetsRu, ...editorialRu, ...olimRu, ...tutorsRu, ...accountRu, ...siteRu };

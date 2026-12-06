// The browser-side dictionaries only: client components import from here, never from ./index,
// so the server-only page dictionaries stay out of the client bundle.
import type { ContentLang, Dict } from "../config";
import chromeAr from "./chrome.ar.json";
import chromeEn from "./chrome.en.json";
import chromeRu from "./chrome.ru.json";

export const CHROME_AR: Dict = chromeAr;
export const CHROME_EN: Dict = chromeEn;
export const CHROME_RU: Dict = chromeRu;
/** Labels around a lesson or sheet written in another language, whatever the reader's site language. */
export const CONTENT_CHROME: Record<ContentLang, Dict> = { ar: CHROME_AR, ru: CHROME_RU };

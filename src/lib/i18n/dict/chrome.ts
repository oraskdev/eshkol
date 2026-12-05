// The browser-side dictionaries only: client components import from here, never from ./index,
// so the server-only page dictionaries stay out of the client bundle.
import type { Dict } from "../config";
import chromeAr from "./chrome.ar.json";
import chromeEn from "./chrome.en.json";

export const CHROME_AR: Dict = chromeAr;
export const CHROME_EN: Dict = chromeEn;

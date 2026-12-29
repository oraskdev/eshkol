// The personal area's own strings. Only that page gets them, so they are not shipped with every page.
import type { Dict, Locale } from "../config";
import { CHROME_AR, CHROME_EN, CHROME_RU } from "./chrome";
import ar from "./account.ar.json";
import en from "./account.en.json";
import ru from "./account.ru.json";

export const accountDict = (locale: Locale): Dict =>
  ({ he: {}, ar: { ...CHROME_AR, ...ar }, en: { ...CHROME_EN, ...en }, ru: { ...CHROME_RU, ...ru } })[locale];

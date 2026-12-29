import { editorialPublic, type Worksheet } from "./editorial-supplement";
import { isContentLang } from "../i18n/config";
import inventory from "./worksheet-index.json";

// JSON imports may widen language tags to string. Validate the actual values
// before using them to choose text direction or count a language edition.
function checkedInventory(rows: (Omit<Worksheet, "lang"> & { lang?: string })[]): Worksheet[] {
  return rows.map(({ lang, ...sheet }) => {
    if (lang === undefined) return sheet;
    if (!isContentLang(lang)) throw new Error("Invalid worksheet language for " + sheet.slug);
    return { ...sheet, lang };
  });
}

export const worksheets = checkedInventory(inventory);
export const allWorksheets = () => worksheets.concat(editorialPublic().sheets);
export const findWorksheet = (key: string) =>
  allWorksheets().find((w) => "ws-" + w.slug === key);

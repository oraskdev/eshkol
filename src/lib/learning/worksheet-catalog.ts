import { editorialPublic } from "./editorial-supplement";
import inventory from "./worksheet-index.json";
export const worksheets = inventory;
export const allWorksheets = () => worksheets.concat(editorialPublic().sheets);
export const findWorksheet = (key: string) =>
  allWorksheets().find((w) => "ws-" + w.slug === key);

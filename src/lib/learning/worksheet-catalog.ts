import inventory from "./worksheet-index.json";
export const worksheets = inventory;
export const findWorksheet = (key: string) =>
  worksheets.find((w) => "ws-" + w.slug === key);

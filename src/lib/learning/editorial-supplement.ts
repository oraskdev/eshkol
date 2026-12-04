import type { Resource } from "./catalog";
import type inventory from "./worksheet-index.json";

export type Worksheet = (typeof inventory)[number] & {
  sourceGuide?: Resource["sourceGuide"];
};
type Supplement = {
  lessons: Resource[];
  sheets: Worksheet[];
  canonicals: string[];
};
const empty: Supplement = { lessons: [], sheets: [], canonicals: [] };
const store = globalThis as typeof globalThis & {
  kitaEditorialPublic?: Supplement;
};
export const editorialPublic = () => store.kitaEditorialPublic ?? empty;
export function installPublicCatalogue(value: Supplement) {
  store.kitaEditorialPublic = value;
}

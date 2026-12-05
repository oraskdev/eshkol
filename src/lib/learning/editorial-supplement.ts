import type { Resource } from "./catalog";


export type Worksheet = {
  slug: string; title: string; band: string; level: string; preview: string; intro: string; method: string; topic: string;
  subjects?: string[]; stages?: {level: string; prompt: string}[]; relatedPath?: string;
  sourceGuide?: Resource["sourceGuide"];
  /** Arabic worksheets for Arabic-speaking students. */
  lang?: "ar";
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

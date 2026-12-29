/**
 * "Continue where you left off": the last pages opened on this device. Kept only in the browser's
 * own storage, never sent anywhere, and cleared with one button.
 */
export type Visit = { path: string; title: string };
const KEY = "kita_recent_v1", MAX = 6;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const page = /^(?:\/(?:ar|en|ru))?\/(?:learn|worksheets|games|tools|coloring|magazine|news|studio)\/[a-z0-9-]{1,80}$/;
const directory = /\/(?:magazine\/category|news\/editorial|worksheets\/grades)$/;

export const isContentPage = (path: string) => page.test(path) && !directory.test(path);
export function readVisits(store: Store | undefined): Visit[] {
  try {
    const rows: unknown = JSON.parse(store?.getItem(KEY) ?? "[]");
    return Array.isArray(rows)
      ? rows.filter((r): r is Visit => !!r && typeof r.path === "string" && isContentPage(r.path) && typeof r.title === "string" && !!r.title.trim())
        .map((r) => ({ path: r.path, title: r.title.slice(0, 120) })).slice(0, MAX)
      : [];
  } catch {
    return [];
  }
}
export function addVisit(store: Store | undefined, visit: Visit) {
  if (!isContentPage(visit.path) || !visit.title.trim()) return;
  try {
    const rest = readVisits(store).filter((r) => r.path !== visit.path);
    store?.setItem(KEY, JSON.stringify([{ path: visit.path, title: visit.title.trim().slice(0, 120) }, ...rest].slice(0, MAX)));
  } catch {
    // Storage may be full or blocked: the page works the same without the list.
  }
}
export function clearVisits(store: Store | undefined) {
  try {
    store?.removeItem(KEY);
  } catch {}
}

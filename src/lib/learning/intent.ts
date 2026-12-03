import { actions, type Action } from "./catalog";
import { publicBrowsingPath } from "../public-site";
export type Intent = {
  action: Action;
  slug: string;
  value?: string;
  challenge?: string;
  version?: string;
  url: string;
  scroll: number;
};
export function parseIntent(data: unknown): Intent | null {
  if (!data || typeof data !== "object") return null;
  const i = data as Partial<Intent>;
  if (
    !actions.includes(i.action as Action) ||
    typeof i.slug !== "string" ||
    !/^[a-z0-9-]{1,80}$/.test(i.slug) ||
    typeof i.url !== "string" ||
    i.url.length > 16000 ||
    !i.url.startsWith("/") ||
    /[\\\r\n]/.test(i.url) ||
    i.url.startsWith("//")
  )
    return null;
  const u = new URL(i.url, "https://kitaalef.com");
  if (!publicBrowsingPath(u.pathname) && u.pathname !== "/dashboard")
    return null;
  return {
    action: i.action!,
    slug: i.slug,
    url: u.pathname + u.search + u.hash,
    scroll: Math.max(0, Math.min(Number(i.scroll) || 0, 1000000)),
    version: typeof i.version === "string" ? i.version.slice(0, 64) : undefined,
    challenge:
      typeof i.challenge === "string" ? i.challenge.slice(0, 1000) : undefined,
    value: typeof i.value === "string" ? i.value.slice(0, 160) : undefined,
  };
}

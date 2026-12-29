import { actions, type Action } from "./catalog";
import { publicBrowsingPath } from "../public-site";
import { splitLocale } from "../i18n/config";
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
  // A language prefix (/ru/...) shows the same page, so it may be returned to as well.
  const path = splitLocale(u.pathname)[1];
  if (!publicBrowsingPath(path) && !["/dashboard", "/join", "/tutors/join"].includes(path) && !/^\/tutors\/[a-z0-9]{20,40}$/.test(path))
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

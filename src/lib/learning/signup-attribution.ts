import { actions, type Action } from "./catalog";

/**
 * Per-account signup provenance. Only first-party, allowlisted, non-identifying
 * values are ever stored: the original method, the protected action that
 * prompted signup and the public pathname where it started. No query strings,
 * fragments, referrer URLs, IP addresses or browser identifiers.
 */
export type SignupMethod = "email" | "google";

/** Public, crawlable first path segments. Anything else (accounts, admin, classroom, API) is never stored. */
const PUBLIC_SECTIONS = new Set([
  "learn", "worksheets", "coloring", "magazine", "news", "games", "tools", "calculators",
  "calendars", "studio", "activities", "kindergarten", "teachers", "parents", "students", "tutors",
  "bagrut", "psychometric", "class-committee-ideas", "custom-apps", "about", "rss",
]);

export function safeSignupAction(raw: unknown): Action | null {
  return typeof raw === "string" && (actions as readonly string[]).includes(raw) ? (raw as Action) : null;
}

/** Returns a canonical public pathname or null. Strips query/fragment, rejects private areas. */
export function safeSignupPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) return null;
  let path = raw.split(/[?#]/)[0];
  try {
    path = decodeURIComponent(path);
  } catch {
    return null;
  }
  path = path.replace(/\/{2,}/g, "/").replace(/(.)\/$/, "$1");
  if (path.length > 160 || /[\s<>"'\\]|\.\./.test(path)) return null;
  if (path === "/") return "/";
  const first = path.split("/")[1];
  if (!PUBLIC_SECTIONS.has(first)) return null;
  // Path segments: letters (any script), digits, dash, underscore only.
  if (!path.split("/").slice(1).every((s) => /^[\p{L}\p{N}_-]{1,100}$/u.test(s))) return null;
  return path;
}

/** Fields written once, at account creation. */
export function signupFields(method: SignupMethod, action: unknown, path: unknown) {
  return { signupMethod: method, signupAction: safeSignupAction(action), signupPath: safeSignupPath(path) };
}

/** Masks an e-mail for list views: "dana.cohen@gmail.com" -> "d•••n@gmail.com". */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at < 1) return "•••";
  const local = email.slice(0, at), domain = email.slice(at + 1);
  const shown = local.length <= 2 ? local[0] + "•" : local[0] + "•••" + local[local.length - 1];
  return shown + "@" + domain;
}

export const METHOD_HE: Record<string, string> = { email: "אימייל וסיסמה", google: "Google" };

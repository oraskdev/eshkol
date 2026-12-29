/** Where to go after signing up or in: a page of this site, never another address, the API or the sign-up page itself. */
export function safeNext(raw: unknown, fallback = "/dashboard"): string {
  if (typeof raw !== "string" || raw.length > 600 || !raw.startsWith("/") || /^\/[/\\]|[\\\s<>"]/.test(raw)) return fallback;
  let url: URL;
  try {
    url = new URL(raw, "https://kitaalef.com");
  } catch {
    return fallback;
  }
  if (url.origin !== "https://kitaalef.com") return fallback;
  if (/^(?:\/(?:ar|en|ru))?\/(?:api|join|login|admin|media)(?:\/|$)/.test(url.pathname)) return fallback;
  return url.pathname + url.search + url.hash;
}

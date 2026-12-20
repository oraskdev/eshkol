import { isCatalogSearch } from "@/lib/seo/catalog-filters";
import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE, LOCALE_HEADER, LOCALE_SOURCE_HEADER, PATH_HEADER, splitLocale } from "@/lib/i18n/config";

/**
 * First line of defence for private zones: no session cookie → straight to
 * the login page with a real HTTP redirect, before anything renders.
 * (Real authorisation — session validity, roles, child ownership — is
 * enforced again in every layout, page and server action.)
 *
 * Also routes languages: /ar/..., /en/... and /ru/... serve the same pages in Arabic, English or Russian and
 * remember the choice in a cookie, so unprefixed internal links keep the reader's language.
 * /he/... returns to the Hebrew URLs and forgets the choice.
 */
const PRIVATE = ["/world", "/parent", "/teacher", "/admin", "/onboarding/consent", "/onboarding/photo", "/onboarding/profile", "/onboarding/done"];
const YEAR = 60 * 60 * 24 * 365;

export function proxy(req: NextRequest) {
  const [prefix, pathname] = splitLocale(req.nextUrl.pathname);
  if (PRIVATE.some((p) => pathname === p || pathname.startsWith(p + "/")) && !req.cookies.has("eshkol_session")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (prefix === "he") {
    const url = req.nextUrl.clone();
    url.pathname = pathname;
    const res = NextResponse.redirect(url);
    res.cookies.delete(LOCALE_COOKIE);
    return res;
  }
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  // News has permanent, independently crawlable URLs. A saved language
  // must never change the canonical or text of the unprefixed edition.
  const news = pathname === "/news" || pathname.startsWith("/news/");
  const locale = prefix ?? (!news && isLocale(saved) && saved !== "he" ? saved : null);
  const h = new Headers(req.headers);
  h.delete(LOCALE_HEADER);
  h.delete(LOCALE_SOURCE_HEADER);
  h.set(PATH_HEADER, pathname);
  if (locale) {
    h.set(LOCALE_HEADER, locale);
    h.set(LOCALE_SOURCE_HEADER, prefix ? "prefix" : "cookie");
  }
  // Next's "has" header rules skip empty query values. Match the metadata
  // even when a form sends an empty field or a repeated key ending in one.
  const emptyFilter = [...req.nextUrl.searchParams].some(([key, value]) =>
    value === "" && isCatalogSearch(pathname, { [key]: value }),
  );
  if (!prefix) {
    const res = NextResponse.next({ request: { headers: h } });
    if (emptyFilter) res.headers.set("X-Robots-Tag", "noindex, follow");
    return res;
  }
  const url = req.nextUrl.clone();
  url.pathname = pathname;
  const res = NextResponse.rewrite(url, { request: { headers: h } });
  if (emptyFilter) res.headers.set("X-Robots-Tag", "noindex, follow");
  if (saved !== prefix) res.cookies.set(LOCALE_COOKIE, prefix, { path: "/", maxAge: YEAR, sameSite: "lax" });
  return res;
}

export const config = {
  // Pages only: no API routes, framework assets, media or files with an extension.
  matcher: ["/((?!api/|_next/|media/|rss/|sitemaps/|.*\\.[a-z0-9]+$).*)"],
};

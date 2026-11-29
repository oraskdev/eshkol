import { NextResponse, type NextRequest } from "next/server";

/**
 * First line of defence for private zones: no session cookie → straight to
 * the login page with a real HTTP redirect, before anything renders.
 * (Real authorisation — session validity, roles, child ownership — is
 * enforced again in every layout, page and server action.)
 */
const PRIVATE = ["/world", "/parent", "/teacher", "/admin", "/onboarding/consent", "/onboarding/photo", "/onboarding/profile", "/onboarding/done"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PRIVATE.some((p) => pathname === p || pathname.startsWith(p + "/")) && !req.cookies.has("eshkol_session")) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/world/:path*", "/parent/:path*", "/teacher/:path*", "/admin/:path*", "/onboarding/:path*"],
};

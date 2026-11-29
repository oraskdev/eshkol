import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { newToken } from "@/lib/auth/tokens";
import { googleEnabled, googleRedirectUri } from "@/lib/auth/google";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!googleEnabled()) return NextResponse.redirect(new URL("/login", req.url));
  const state = newToken();
  (await cookies()).set("eshkol_gstate", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 600 });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: googleRedirectUri(req),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();
  return NextResponse.redirect(url);
}

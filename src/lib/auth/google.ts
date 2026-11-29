/** Google sign-in (OAuth 2.0 authorization-code flow). Optional. */
export function googleEnabled(): boolean {
  return !!process.env.GOOGLE_CLIENT_ID && !!process.env.GOOGLE_CLIENT_SECRET;
}

/** Canonical public origin. APP_URL must be set in production. */
export function appOrigin(req: Request): string {
  const env = process.env.APP_URL?.replace(/\/$/, "");
  if (env) return env;
  return new URL(req.url).origin;
}

export function googleRedirectUri(req: Request): string {
  return `${appOrigin(req)}/api/auth/callback/google`;
}

export type GoogleIdentity = { sub: string; email: string; name: string };

/** Exchanges the code and returns a VERIFIED identity, or null. */
export async function exchangeGoogleCode(code: string, redirectUri: string): Promise<GoogleIdentity | null> {
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(15_000),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.id_token) return null;
    // Let Google validate the signature/expiry of the ID token.
    const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(token.id_token)}`, { signal: AbortSignal.timeout(15_000) });
    const info = await infoRes.json();
    if (!infoRes.ok) return null;
    if (info.aud !== process.env.GOOGLE_CLIENT_ID) return null;
    if (!["accounts.google.com", "https://accounts.google.com"].includes(info.iss)) return null;
    if (String(info.email_verified) !== "true" || !info.email || !info.sub) return null;
    return { sub: String(info.sub), email: String(info.email).toLowerCase(), name: String(info.name || info.given_name || "הורה").slice(0, 60) };
  } catch {
    return null;
  }
}

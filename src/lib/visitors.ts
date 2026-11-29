import { createHash } from "node:crypto";

/**
 * Privacy-friendly visit tracking — pure helpers (unit tested).
 * No cookies and no stored IP: a visitor is a one-way hash of
 * (day + IP + browser + server secret), so it cannot be reversed and the
 * same person gets a different id every day.
 */
export function visitorHash(ip: string, userAgent: string, day: string, secret: string): string {
  return createHash("sha256").update(`${day}|${ip}|${userAgent}|${secret}`).digest("hex").slice(0, 20);
}

const BOT = /bot|crawl|spider|slurp|preview|monitor|headless|lighthouse|curl|wget|python-requests|uptime|render|pingdom|facebookexternalhit|whatsapp/i;
export function isBot(userAgent: string): boolean {
  return !userAgent || BOT.test(userAgent);
}

export function deviceOf(userAgent: string): "mobile" | "tablet" | "desktop" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Strips query strings and replaces record ids, so paths never carry personal identifiers or tokens. */
export function cleanPath(raw: string): string | null {
  if (typeof raw !== "string" || !raw.startsWith("/")) return null;
  const path = raw.split(/[?#]/)[0].slice(0, 160);
  if (path.startsWith("/api/") || path.startsWith("/_next/")) return null;
  return path.replace(/\/c[a-z0-9]{20,}(?=\/|$)/g, "/:id").replace(/\/[A-Za-z0-9_-]{24,}(?=\/|$)/g, "/:id") || "/";
}

/** Keeps only the host of an external referrer. */
export function cleanReferrer(raw: unknown, ownHost: string): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === ownHost.replace(/^www\./, "").toLowerCase()) return null;
    return host.slice(0, 80);
  } catch {
    return null;
  }
}

import { safeSignupPath } from "@/lib/learning/signup-attribution";
import { deviceOf } from "@/lib/visitors";
import { utmToken } from "./signals";

/**
 * First-touch visit context for signup attribution.
 *
 * Set by /api/growth/signal on a measured visitor's first entry (only after they allowed
 * measurement), kept for 30 days and read once when a public learning account is created.
 * It carries no identifier: a channel bucket, sanitized utm source/campaign tokens and the
 * public landing path. Nothing in it can single out a person.
 */
export const ENTRY_COOKIE = "kita_entry";
export const ENTRY_MAX_AGE = 30 * 24 * 3600;

export const CHANNELS = [
  "organic-search",
  "social",
  "messaging",
  "email",
  "paid",
  "ai-referral",
  "referral",
  "direct-unattributed",
] as const;
export type Channel = (typeof CHANNELS)[number];

export const CHANNEL_HE: Record<string, string> = {
  "organic-search": "חיפוש אורגני (Google/Bing)",
  social: "רשתות חברתיות",
  messaging: "וואטסאפ / טלגרם",
  email: "אימייל",
  paid: "פרסום ממומן",
  "ai-referral": "עוזרי AI",
  referral: "אתרים מפנים",
  "direct-unattributed": "ישיר / לא ידוע",
};

export type Entry = { channel: Channel; source: string; campaign: string; landing: string };

export function encodeEntry(e: Entry): string {
  return [e.channel, e.source, e.campaign, e.landing].map(encodeURIComponent).join("|");
}

/** Parses and re-validates every field; anything unexpected yields null (never trusted as-is). */
export function decodeEntry(raw: string | undefined | null): Entry | null {
  if (!raw || raw.length > 400) return null;
  const parts = raw.split("|");
  if (parts.length !== 4) return null;
  let decoded: string[];
  try {
    decoded = parts.map(decodeURIComponent);
  } catch {
    return null;
  }
  const [channel, source, campaign, landing] = decoded;
  if (!(CHANNELS as readonly string[]).includes(channel)) return null;
  if ((source && utmToken(source) !== source) || (campaign && utmToken(campaign) !== campaign)) return null;
  const path = landing ? safeSignupPath(landing) : null;
  if (landing && path !== landing) return null;
  return { channel: channel as Channel, source, campaign, landing };
}

const LOCALES = new Set(["he", "ar", "en", "ru"]);

/** Fields written once at account creation, next to signupFields(). */
export function signupEntryFields(cookies: { get(name: string): { value: string } | undefined }, userAgent: string) {
  const entry = decodeEntry(cookies.get(ENTRY_COOKIE)?.value);
  const locale = cookies.get("kita_locale")?.value;
  return {
    signupChannel: entry?.channel ?? null,
    signupSource: entry?.source || null,
    signupCampaign: entry?.campaign || null,
    signupLanding: entry?.landing || null,
    signupDevice: userAgent ? deviceOf(userAgent) : null,
    signupLocale: locale && LOCALES.has(locale) ? locale : "he",
  };
}

/** Minimal cookie reader for handlers that only hold a plain Request. */
export function headerCookies(header: string | null) {
  const jar = new Map<string, string>();
  for (const part of (header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) jar.set(part.slice(0, i).trim(), part.slice(i + 1).trim());
  }
  return { get: (name: string) => (jar.has(name) ? { value: jar.get(name)! } : undefined) };
}

import { createHmac, timingSafeEqual } from "node:crypto";

/** Admin inbox helpers — pure, unit tested. */

/**
 * Verifies a Svix-signed webhook (the scheme Resend uses).
 * signed content = `${id}.${timestamp}.${rawBody}`, HMAC-SHA256 with the
 * base64 secret after "whsec_". Rejects timestamps older than 5 minutes.
 */
export function verifyWebhook(secret: string, h: { id: string | null; timestamp: string | null; signature: string | null }, rawBody: string, now = Date.now()): boolean {
  if (!secret || !h.id || !h.timestamp || !h.signature) return false;
  const ts = Number(h.timestamp);
  if (!Number.isFinite(ts) || Math.abs(now / 1000 - ts) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${h.id}.${h.timestamp}.${rawBody}`).digest();
  return h.signature.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) return false;
    const given = Buffer.from(sig, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

/** "Dana Cohen <dana@x.com>" → { name, address } */
export function parseAddress(raw: string): { name: string | null; address: string } {
  const m = /^\s*"?([^"<]*)"?\s*<([^>]+)>\s*$/.exec(raw);
  if (m) return { name: m[1].trim() || null, address: m[2].trim().toLowerCase() };
  return { name: null, address: raw.trim().toLowerCase() };
}

export function isValidEmail(s: string): boolean {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s) && s.length <= 200;
}

export function baseSubject(subject: string): string {
  let s = subject.trim();
  for (let i = 0; i < 6; i++) {
    const next = s.replace(/^(re|fwd?|fw|השב|תשובה|הועבר)\s*[:：]\s*/i, "");
    if (next === s) break;
    s = next;
  }
  return s.trim() || "(ללא נושא)";
}

/** One conversation = the other person's address + the subject without Re:/Fwd: prefixes. */
export function threadKeyOf(counterpart: string, subject: string): string {
  return `${counterpart.trim().toLowerCase()}|${baseSubject(subject).toLowerCase()}`.slice(0, 300);
}

export function replySubject(subject: string): string {
  return /^re\s*:/i.test(subject.trim()) ? subject.trim() : `Re: ${subject.trim() || "(ללא נושא)"}`;
}

/** Text fallback for HTML-only mail. */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|h[1-6]|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Which of the recipients is one of our own addresses? */
export function ownRecipient(to: string[], domain: string): string | null {
  const d = "@" + domain.toLowerCase();
  for (const t of to) {
    const a = parseAddress(t).address;
    if (a.endsWith(d)) return a;
  }
  return null;
}

/** Local part an admin may send from: letters, digits, dot, dash, underscore. */
export function cleanLocalPart(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40) || "info";
}

/** Transactional e-mail through Resend. Optional: without a key nothing is sent. */
export function emailEnabled(): boolean {
  return !!process.env.RESEND_API_KEY;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendEmail(to: string, subject: string, heading: string, text: string, button?: { label: string; url: string }, context: "class"|"learning"="class", idempotencyKey?:string, frame:{dir:"rtl"|"ltr";footer?:string;replyTo?:string}={dir:"rtl"}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const html = `<div dir="${frame.dir}" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#f6f1ff;border-radius:20px;color:#231942">
  <h1 style="color:#6525d3;font-size:24px;margin:0 0 12px">${context==="class"?"🍇 ":""}${esc(heading)}</h1>
  <p style="font-size:16px;line-height:1.7;white-space:pre-line">${esc(text)}</p>
  ${button ? `<p style="text-align:center;margin:24px 0"><a href="${esc(button.url)}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:12px 24px;border-radius:14px;font-weight:bold;font-size:17px">${esc(button.label)}</a></p>` : ""}
  <p style="font-size:12px;color:#777">${frame.footer?esc(frame.footer):(context==="class"?"הודעה אוטומטית ממרחב הכיתה הפרטי.":"הודעה בנוגע לחשבון הלמידה באתר KitaAlef.")+" אם לא ביקשתם אותה, אפשר להתעלם."}</p></div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json",...(idempotencyKey?{"Idempotency-Key":idempotencyKey}:{}) },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || (context==="class"?"ESHKOL A1 <onboarding@resend.dev>":"KitaAlef <onboarding@resend.dev>"), to: [to], subject, html, text: button ? `${text}\n\n${button.url}` : text, ...(frame.replyTo?{reply_to:[frame.replyTo]}:{}) }),
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** The Friday digest goes out only with a sender set up, so the site offers it only then. */
export const digestEnabled = () =>
  !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM && process.env.KITA_DIGEST !== "off";

/** Domain we send from / receive at, taken from EMAIL_FROM (e.g. "kitaalef.com"). */
export function mailDomain(): string | null {
  const m = /@([a-z0-9.-]+\.[a-z]{2,})>?\s*$/i.exec(process.env.EMAIL_FROM || "");
  return m ? m[1].toLowerCase() : null;
}

/** Plain-text e-mail with custom headers (used by the admin inbox for replies). */
export async function sendPlainEmail(input: { from: string; to: string; subject: string; text: string; headers?: Record<string, string> }): Promise<{ ok: true; id: string | null } | { ok: false; error: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, error: "EMAIL_DISABLED" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: input.from, to: [input.to], subject: input.subject, text: input.text, reply_to: input.from, headers: input.headers }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: String(data?.message || `HTTP ${res.status}`).slice(0, 200) };
    return { ok: true, id: typeof data?.id === "string" ? data.id : null };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message.slice(0, 200) : "UNKNOWN" };
  }
}

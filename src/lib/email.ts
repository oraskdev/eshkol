/** Transactional e-mail through Resend. Optional: without a key nothing is sent. */
export function emailEnabled(): boolean {
  return !!process.env.RESEND_API_KEY;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendEmail(to: string, subject: string, heading: string, text: string, button?: { label: string; url: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;background:#f6f1ff;border-radius:20px;color:#231942">
  <h1 style="color:#6525d3;font-size:24px;margin:0 0 12px">🍇 ${esc(heading)}</h1>
  <p style="font-size:16px;line-height:1.7;white-space:pre-line">${esc(text)}</p>
  ${button ? `<p style="text-align:center;margin:24px 0"><a href="${esc(button.url)}" style="background:#7c3aed;color:#fff;text-decoration:none;padding:12px 24px;border-radius:14px;font-weight:bold;font-size:17px">${esc(button.label)}</a></p>` : ""}
  <p style="font-size:12px;color:#777">הודעה אוטומטית ממרחב הכיתה הפרטי. אם לא ביקשתם אותה, אפשר להתעלם.</p></div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "ESHKOL A1 <onboarding@resend.dev>", to: [to], subject, html, text: button ? `${text}\n\n${button.url}` : text }),
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Output safety for anything a 6-year-old might read. Runs on every AI
 * result (in addition to the provider's own moderation) and on teacher/admin
 * free text shown to children. Pure — unit tested.
 */
const BLOCKED = [
  // Hebrew
  "מוות", "למות", "הרג", "רצח", "דם", "אקדח", "רובה", "סכין", "פצצה", "מלחמה", "טרור", "סמים", "אלכוהול", "בירה", "יין ", "סיגרי",
  "מפחיד מאוד", "שונא", "טיפש", "מטומטם", "שמן ", "מכוער", "סקס", "עירום", "נשיקה לוהטת", "התאבד", "הימור",
  // English
  "kill", "murder", "blood", "gun", "weapon", "bomb", "drug", "alcohol", "sex", "nude", "suicide", "hate", "stupid", "gambl",
];

export type SafetyResult = { ok: boolean; text: string; reasons: string[] };

export function sanitizeChildText(raw: string, maxLength = 4000): SafetyResult {
  const reasons: string[] = [];
  let text = raw
    .replace(/<[^>]*>/g, "") // no markup
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*_#`>]+/g, "") // markdown noise
    .replace(/\r/g, "");

  if (/(https?:\/\/|www\.)\S+/i.test(text)) {
    reasons.push("קישור חיצוני");
    text = text.replace(/(https?:\/\/|www\.)\S+/gi, "");
  }
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) {
    reasons.push("כתובת מייל");
    text = text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "");
  }
  if (/(\+?\d[\d\s-]{7,}\d)/.test(text)) {
    reasons.push("מספר טלפון");
    text = text.replace(/(\+?\d[\d\s-]{7,}\d)/g, "");
  }
  const lower = text.toLowerCase();
  const hits = BLOCKED.filter((w) => lower.includes(w.toLowerCase()));
  if (hits.length) reasons.push(`מילים לא מתאימות: ${hits.map((h) => h.trim()).join(", ")}`);

  text = text.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length > maxLength) text = text.slice(0, maxLength).trimEnd() + "…";

  // Blocked words fail the check; stripped links/contacts are fixed silently.
  return { ok: hits.length === 0 && text.length > 0, text, reasons };
}

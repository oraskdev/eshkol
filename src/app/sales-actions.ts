"use server";

import { prisma } from "@/lib/db";
import { isValidEmail, threadKeyOf } from "@/lib/inbox";
import { findGuide } from "@/lib/activity-guides";
import { SALES } from "@/lib/public-site";
import { clientIp } from "@/lib/request";
import { rateLimit } from "@/lib/rate-limit";
import type { FormState } from "@/components/ui/forms";

export async function sendInquiry(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const message = String(form.get("message") ?? "").trim();
  const ok = "תודה! הפנייה התקבלה. נחזור אליכם במייל.";
  if (form.get("website")) return { ok };
  if (!isValidEmail(email) || !message || message.length > 3000) return { error: "יש למלא כתובת אימייל תקינה והודעה של עד 3,000 תווים." };
  if (!rateLimit(`sales-form:${await clientIp()}`, 6, 15 * 60_000)) return { error: "התקבלו כמה פניות ברצף. אפשר לנסות שוב בהמשך או לפנות אלינו במייל." };
  const band = form.get("gradeBand");
  const grade = band === "primary" ? "יסודי · א׳–ו׳" : band === "secondary" ? "חטיבה ותיכון · ז׳–י״ב" : "";
  const text = grade ? `שכבת גיל: ${grade}\n\n${message}` : message;
  const guide = findGuide(form.get("activity"));
  const subject = guide ? `בקשת הצעה מהאתר · ${guide.occasion}` : "פנייה מהאתר להקמת מרחב כיתתי";
  try {
    await prisma.inboxMessage.create({ data: {
      direction: "IN", threadKey: threadKeyOf(email, subject), fromAddr: email,
      toAddr: SALES.toLowerCase(), salesTopic: guide?.slug ?? "general", subject, text, isRead: false,
    } });
  } catch {
    return { error: "הפנייה לא נשמרה. אפשר לנסות שוב או לכתוב אלינו ישירות במייל." };
  }
  return { ok };
}

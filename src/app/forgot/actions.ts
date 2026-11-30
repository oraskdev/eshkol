"use server";

import { headers } from "next/headers";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { emailEnabled, sendEmail } from "@/lib/email";
import { createPasswordReset, resetPassword } from "@/lib/services/password-reset";
import { getBrand } from "@/lib/classroom";
import { audit } from "@/lib/services/activity";
import type { FormState } from "@/components/ui/forms";

export async function forgotAction(_: FormState, form: FormData): Promise<FormState> {
  if (!emailEnabled()) return { error: "שחזור במייל אינו פעיל. פנו למנהל הכיתה לאיפוס הסיסמה." };
  const email = String(form.get("email") ?? "");
  if (!rateLimit(`forgot:${await clientIp()}`, 40, 15 * 60_000) || !rateLimit(`forgot:${email.toLowerCase()}`, 3, 15 * 60_000)) return { error: "יותר מדי בקשות. נסו שוב מאוחר יותר." };
  const reset = await createPasswordReset(email);
  if (reset) {
    const h = await headers();
    const origin = process.env.APP_URL?.replace(/\/$/, "") || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
    const brand = await getBrand();
    await sendEmail(reset.email, `איפוס סיסמה · ${brand.appNameHe}`, brand.appNameHe, `שלום ${reset.name},\nקיבלנו בקשה לאיפוס הסיסמה שלך. הקישור תקף לשעה אחת.`, { label: "בחירת סיסמה חדשה", url: `${origin}/reset?token=${reset.token}` });
  }
  // Same answer whether or not the address exists.
  return { ok: "אם הכתובת רשומה אצלנו, נשלח אליה עכשיו קישור לאיפוס הסיסמה." };
}

export async function resetAction(_: FormState, form: FormData): Promise<FormState> {
  if (!rateLimit(`reset:${await clientIp()}`, 60, 15 * 60_000)) return { error: "יותר מדי ניסיונות. נסו שוב מאוחר יותר." };
  const password = String(form.get("password") ?? "");
  if (password !== String(form.get("password2") ?? "")) return { error: "הסיסמאות לא זהות." };
  const res = await resetPassword(String(form.get("token") ?? ""), password);
  if (res === "weak") return { error: "הסיסמה צריכה להיות באורך 8 תווים לפחות." };
  if (res === "invalid") return { error: "הקישור אינו תקף או שפג תוקפו. בקשו קישור חדש." };
  await audit(null, "PASSWORD_RESET_BY_EMAIL");
  return { ok: "הסיסמה הוחלפה! אפשר להיכנס עכשיו עם הסיסמה החדשה." };
}

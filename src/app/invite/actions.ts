"use server";

import { redirect } from "next/navigation";
import { lookupInvite } from "@/lib/services/onboarding";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { setInviteCookie } from "@/lib/onboarding-cookie";
import type { FormState } from "@/components/ui/forms";

const MESSAGES = {
  invalid: "הקוד לא נמצא. בדקו שהקלדתם אותו בדיוק כמו שקיבלתם.",
  used: "הקוד הזה כבר נוצל. אם כבר נרשמתם — היכנסו עם האימייל והסיסמה.",
  revoked: "הקוד בוטל. פנו למנהל הכיתה לקבלת קוד חדש.",
  expired: "תוקף הקוד פג. פנו למנהל הכיתה לקבלת קוד חדש.",
  locked: "הקוד ננעל אחרי יותר מדי ניסיונות. פנו למנהל הכיתה.",
} as const;

export async function submitInviteAction(_: FormState, form: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`invite:${ip}`, 8, 10 * 60_000)) return { error: "יותר מדי ניסיונות. נסו שוב בעוד כמה דקות." };
  const res = await lookupInvite(String(form.get("code") ?? ""));
  if (!res.ok) return { error: MESSAGES[res.reason] };
  await setInviteCookie(res.inviteId);
  redirect("/onboarding/confirm");
}

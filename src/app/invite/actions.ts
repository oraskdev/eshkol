"use server";

import { redirect } from "next/navigation";
import { lookupInvite } from "@/lib/services/onboarding";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { setInviteCookie } from "@/lib/onboarding-cookie";
import type { FormState } from "@/components/ui/forms";

const MESSAGES = {
  invalid: "הקוד לא נמצא. בדקו שהקלדתם אותו בדיוק כמו שקיבלתם.",
  used: "הקוד הזה כבר נוצל פעמיים (להורה ולמכשיר של הילד/ה). הורים נכנסים עם האימייל והסיסמה; לחיבור מכשיר נוסף אפשר לאפס מ״אזור ההורים ← הגדרות״.",
  parent_first: "קודם ההורה נרשם עם הקוד הזה ומסיים את ההרשמה. אחר כך מקלידים אותו שוב במכשיר של הילד/ה.",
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
  redirect(res.mode === "child_device" ? "/onboarding/device" : "/onboarding/confirm");
}

"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { seoCoverage } from "../../../../../scripts/editorial/seo-coverage";
import { requireZone } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { gscConfig } from "@/lib/gsc/config";
import { invalidateGscCache } from "@/lib/gsc/report";
import { resubmitSitemaps } from "@/lib/gsc/sitemaps";
import type { FormState } from "@/components/ui/forms";

// Server actions (POST + Next's built-in origin check), super-admin only, rate limited.
async function superAdmin() {
  const auth = await requireZone("admin");
  return auth.isSuperAdmin ? auth : null;
}

export async function resubmitSitemapsAction(_: FormState, _form: FormData): Promise<FormState> {
  const auth = await superAdmin();
  if (!auth) return { error: "הפעולה זמינה למנהל הראשי בלבד." };
  const config = gscConfig();
  if (config.status !== "ok") return { error: "Search Console לא מוגדר." };
  if (!rateLimit(`gsc-sitemaps:${auth.userId}`, 5, 60 * 60_000)) return { error: "נשלחו יותר מדי בקשות בשעה האחרונה. נסו שוב מאוחר יותר." };
  const result = await resubmitSitemaps(config);
  invalidateGscCache();
  revalidatePath("/admin/analytics/search");
  if (!result.submitted.length) return { error: "השליחה נכשלה: " + (result.failed[0]?.message ?? "שגיאה לא ידועה") };
  return {
    ok: `נשלחו מחדש ${result.submitted.length} מפות אתר ל־Google.` + (result.failed.length ? ` ${result.failed.length} נכשלו: ${result.failed[0].message}` : ""),
  };
}

export async function refreshGscAction(_: FormState, _form: FormData): Promise<FormState> {
  const auth = await superAdmin();
  if (!auth) return { error: "הפעולה זמינה למנהל הראשי בלבד." };
  if (!rateLimit(`gsc-refresh:${auth.userId}`, 6, 60 * 60_000)) return { error: "רועננו נתונים יותר מדי פעמים בשעה האחרונה." };
  invalidateGscCache();
  revalidatePath("/admin/analytics/search");
  return { ok: "הנתונים ייטענו מחדש מ־Google." };
}

export async function runSeoCoverageAction(_: FormState, _form: FormData): Promise<FormState> {
  const auth = await superAdmin();
  if (!auth) return { error: "הפעולה זמינה למנהל הראשי בלבד." };
  if (gscConfig().status !== "ok") return { error: "Search Console לא מוגדר." };
  if (!rateLimit(`seo-coverage:${auth.userId}`, 3, 60 * 60_000)) return { error: "האוטופילוט הופעל יותר מדי פעמים בשעה האחרונה. נסו שוב מאוחר יותר." };
  // A short run inside the request (40 URLs); the editorial runner continues the day's budget.
  const result = await seoCoverage(prisma, { force: true, chunk: 40 });
  revalidatePath("/admin/analytics/search");
  revalidateTag("seo-discovery", "max");
  if (result.status === "busy") return { error: "האוטופילוט כבר רץ ברגע זה. נסו שוב בעוד דקה." };
  if (result.status === "failed") return { error: "ההרצה נכשלה: " + (result.detail ?? "שגיאה לא ידועה") };
  if (result.status === "unconfigured" || result.status === "invalid") return { error: "Search Console לא מוגדר." };
  if (result.status === "quota") return { ok: `נבדקו ${result.inspected ?? 0} כתובות, ואז המכסה היומית של Google נוצלה. הבדיקות ימשיכו מחר.` };
  return { ok: `נבדקו ${result.inspected ?? 0} כתובות, ${result.indexNow ?? 0} נשלחו ל־IndexNow.` };
}

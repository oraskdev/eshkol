import "server-only";
import { prisma } from "@/lib/db";
import { newToken, hashToken } from "@/lib/auth/tokens";
import { sendEmail, emailEnabled } from "@/lib/email";
import { appOrigin } from "@/lib/auth/google";
import { rateLimit } from "@/lib/rate-limit";

export async function sendAccountLink(
  req: Request,
  account: { id: string; email: string },
  kind: "verify" | "reset" | "delete",
) {
  if (
    !emailEnabled() ||
    account.email.toLowerCase().endsWith(".invalid") ||
    !rateLimit("learn-link:" + kind + ":" + account.id, 3, 60 * 60000)
  )
    return false;
  const token = newToken();
  await prisma.learningAccountLink.create({
    data: {
      accountId: account.id,
      kind,
      token: hashToken(token),
      expiresAt: new Date(Date.now() + 30 * 60000),
    },
  });
  const label = {
    verify: "אימות כתובת האימייל",
    reset: "בחירת סיסמה חדשה",
    delete: "מחיקת חשבון הלמידה",
  }[kind];
  return sendEmail(
    account.email,
    label + " · KitaAlef",
    "KitaAlef",
    label + " לחשבון הלמידה. הקישור בתוקף למשך חצי שעה.",
    {
      label,
      url: appOrigin(req) + "/learning-account/" + kind + "#token=" + token,
    },
    "learning",
  );
}

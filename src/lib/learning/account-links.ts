import "server-only";
import { prisma } from "@/lib/db";
import { newToken, hashToken } from "@/lib/auth/tokens";
import { sendEmail, emailEnabled } from "@/lib/email";
import { appOrigin } from "@/lib/auth/google";
import { rateLimit } from "@/lib/rate-limit";
import { dirOf, isLocale, LOCALE_COOKIE, localePath, translate, type Locale } from "@/lib/i18n/config";
import { ALL_AR, ALL_EN, ALL_RU } from "@/lib/i18n/dict";
import { headerCookies } from "@/lib/growth/entry";

const DICTS = { he: {}, ar: ALL_AR, en: ALL_EN, ru: ALL_RU };
/** The language the reader chose on the site, from the request's cookie. */
export function requestLocale(req: Request): Locale {
  const saved = headerCookies(req.headers.get("cookie")).get(LOCALE_COOKIE)?.value;
  return isLocale(saved) ? saved : "he";
}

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
  const locale = requestLocale(req),
    t = (he: string) => translate(DICTS[locale], he);
  const label = t(
    {
      verify: "אימות כתובת האימייל",
      reset: "בחירת סיסמה חדשה",
      delete: "מחיקת חשבון הלמידה",
    }[kind],
  );
  return sendEmail(
    account.email,
    label + " · KitaAlef",
    "KitaAlef",
    label + ". " + t("הקישור לחשבון הלמידה שלך, בתוקף למשך חצי שעה."),
    {
      label,
      url: appOrigin(req) + localePath(locale, "/learning-account/" + kind) + "#token=" + token,
    },
    "learning",
    undefined,
    { dir: dirOf(locale), footer: t("הודעה בנוגע לחשבון הלמידה באתר KitaAlef. אם לא ביקשתם אותה, אפשר להתעלם.") },
  );
}

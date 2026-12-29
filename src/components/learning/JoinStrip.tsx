import Link from "next/link";
import { cookies } from "next/headers";
import { getT, getPath } from "@/lib/i18n/server";
import { learningCookie } from "@/lib/learning/access";
import { digestEnabled } from "@/lib/email";
import { localePath } from "@/lib/i18n/config";
import "./auth.css";

const TEXT = {
  lesson: ["רוצים לחזור לשיעור הזה?", "חשבון חינמי שומר אותו לאוסף שלכם, יחד עם הדפים והתרגול."],
  sheet: ["רוצים עוד דפים כאלה?", "חשבון חינמי פותח הורדה והדפסה עם תשובות, ושומר את הדפים שבחרתם."],
  saved: ["רוצים לקרוא שוב אחר כך?", "חשבון חינמי שומר מדריכים וכתבות באוסף אחד, בטלפון ובמחשב."],
  story: ["נשארים מעודכנים", "חשבון חינמי שומר מדריכים וכתבות לקריאה חוזרת, ומאפשר לקבל מדריך באימייל פעם בשבוע."],
  color: ["רוצים להדפיס את הציור?", "חשבון חינמי פותח הורדה והדפסה, ושומר את הציורים שבחרתם."],
  home: ["פותחים חשבון חינמי וממשיכים מאותו מקום", "שומרים שיעורים ודפים, מורידים ומדפיסים עם תשובות, ובונים תוכנית למידה למשפחה."],
} as const;

/** An invitation inside the page, for visitors without an account. Never a pop-up, and it hides nothing. */
export async function JoinStrip({ kind }: { kind: Exclude<keyof typeof TEXT, "saved"> }) {
  if ((await cookies()).has(learningCookie)) return null;
  const [t, path] = await Promise.all([getT(), getPath()]);
  const join = localePath(t.locale, "/join") + (path === "/" ? "" : "?next=" + encodeURIComponent(localePath(t.locale, path)));
  const [title, text] = TEXT[kind === "story" && !digestEnabled() ? "saved" : kind];
  return (
    <aside className="join-strip" aria-label={t("חשבון חינמי")} lang={t.locale} dir={t.locale === "he" || t.locale === "ar" ? "rtl" : "ltr"}>
      <p><strong>{t(title)}</strong>{t(text)}</p>
      <nav aria-label={t("הרשמה או כניסה")}>
        <Link className="join-go" href={join} prefetch={false}>{t("הרשמה חינם")}</Link>
        <Link className="join-in" href={join + (path === "/" ? "?" : "&") + "mode=login"} prefetch={false}>{t("כבר יש לי חשבון")}</Link>
      </nav>
    </aside>
  );
}

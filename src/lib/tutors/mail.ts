import "server-only";
import { sendEmail } from "@/lib/email";
import { dirOf, isLocale, localePath, translate, type Locale } from "@/lib/i18n/config";
import { ALL_AR, ALL_EN, ALL_RU } from "@/lib/i18n/dict";
import { SITE } from "@/lib/public-site";
import { REJECT_REASONS, type RejectReason } from "./options";

const DICTS = { he: {}, ar: ALL_AR, en: ALL_EN, ru: ALL_RU };
export const mailLocale = (v: unknown): Locale => (isLocale(v) ? v : "he");
const tr = (locale: Locale) => (he: string) => translate(DICTS[locale], he);

export type TutorMail = { to: string; locale: Locale; name: string; kind: "approved" | "rejected" | "removed" | "imported" | "opened" | "contact"; reason?: string | null; token?: string; key: string;
  /** The board is already open to parents, which changes what a tutor is told. */
  open?: boolean;
  /** A parent's message; the parent agreed to give these details to this tutor. */
  from?: { email: string; phone: string | null; message: string } };

/** Subject, text and button of one message, in the tutor's language. */
export function tutorMail(m: TutorMail) {
  const t = tr(m.locale);
  const page = (path: string) => SITE + localePath(m.locale, path);
  const hello = t("שלום {name},").replace("{name}", () => m.name);
  const why = m.reason && m.reason in REJECT_REASONS ? t(REJECT_REASONS[m.reason as RejectReason]) : "";
  if (m.kind === "contact" && m.from)
    return {
      subject: t("הורה פנה אליך דרך לוח המורים") + " · KitaAlef",
      text: [
        hello,
        t("הורה ראה את המודעה שלך וכתב לך:"),
        m.from.message,
        [t("אימייל:") + " " + m.from.email, m.from.phone && t("טלפון:") + " " + m.from.phone].filter(Boolean).join("\n"),
        t("אפשר פשוט להשיב להודעה הזאת, והתשובה תגיע ישירות אל ההורה. הפרטים נמסרו לך לצורך התשובה בלבד."),
      ].join("\n\n"),
      button: undefined,
    };
  if (m.kind === "opened")
    return {
      subject: t("לוח המורים נפתח להורים") + " · KitaAlef",
      text: [hello, t("לוח המורים הפרטיים של KitaAlef נפתח להורים, והמודעה שלך מופיעה בו. הורים שיפנו אליך דרך האתר יגיעו אליך באימייל.")].join("\n\n"),
      button: { label: t("ללוח המורים"), url: page("/tutors") },
    };
  if (m.kind === "approved")
    return {
      subject: t("המודעה שלך אושרה") + " · KitaAlef",
      text: [hello, m.open ? t("המודעה שלך אושרה ומופיעה עכשיו בלוח המורים הפרטיים. הורים יפנו אליך באימייל דרך האתר, ואפשר לתקן או להסיר אותה בכל רגע.") : t("המודעה שלך אושרה ותופיע בלוח המורים הפרטיים כשהוא ייפתח להורים. עד אז אפשר לתקן או להסיר אותה בכל רגע.")].join("\n\n"),
      button: { label: t("למודעה שלי"), url: page("/tutors/join") },
    };
  if (m.kind === "rejected")
    return {
      subject: t("המודעה שלך צריכה תיקון") + " · KitaAlef",
      text: [hello, t("קראנו את המודעה ששלחת, ולפני שנוכל לאשר אותה צריך לתקן:"), why, t("אפשר לתקן ולשלוח שוב מאותו עמוד.")].filter(Boolean).join("\n\n"),
      button: { label: t("לתיקון המודעה"), url: page("/tutors/join") },
    };
  if (m.kind === "removed")
    return {
      subject: t("המודעה שלך הוסרה מהלוח") + " · KitaAlef",
      text: [hello, t("המודעה שלך הוסרה מלוח המורים הפרטיים. הסיבה:"), why, t("לשאלות אפשר לכתוב אל Sales@kitaalef.com.")].filter(Boolean).join("\n\n"),
      button: undefined,
    };
  return {
    subject: t("הפרטים שלך נוספו ללוח המורים של KitaAlef"),
    text: [
      hello,
      m.open ? t("לפי האישור שנתת לנו, הוספנו את הפרטים שלך ללוח המורים הפרטיים של KitaAlef, שפתוח להורים.") : t("לפי האישור שנתת לנו, הוספנו את הפרטים שלך ללוח המורים הפרטיים של KitaAlef. הלוח עוד לא נפתח להורים, ובינתיים רואים באתר רק כמה מורים הצטרפו."),
      t("בקישור אפשר לראות מה נשמר ולהסיר הכול בלחיצה. אם לא נתת אישור כזה, הסירו את הפרטים שם והם יימחקו מיד."),
      t("כדי לערוך את המודעה, פתחו באתר חשבון חינמי עם כתובת האימייל הזאת."),
    ].join("\n\n"),
    button: { label: t("לצפייה בפרטים או להסרה"), url: page("/tutors/manage") + "#token=" + m.token },
  };
}

/** The same notice for a tutor who gave only a phone number, as one WhatsApp message. */
export function phoneNotice(locale: Locale, name: string, token: string) {
  const t = tr(locale);
  return [
    t("שלום {name},").replace("{name}", () => name),
    t("לפי האישור שנתת לנו, הוספנו אותך ללוח המורים הפרטיים של KitaAlef. הורים שנרשמו לאתר יוכלו לראות את הטלפון שלך ולפנות אליך."),
    t("כאן אפשר לראות מה נשמר, לערוך או להסיר הכול:") + "\n" + SITE + localePath(locale, "/tutors/manage") + "#token=" + token,
  ].join("\n\n");
}

export async function sendTutorMail(m: TutorMail): Promise<boolean> {
  if (m.to.toLowerCase().endsWith(".invalid")) return false;
  const { subject, text, button } = tutorMail(m);
  const footer = tr(m.locale)("הודעה בנוגע ללוח המורים הפרטיים באתר KitaAlef.");
  return sendEmail(m.to, subject, "KitaAlef", text, button, "learning", m.key, { dir: dirOf(m.locale), footer, replyTo: m.from?.email });
}

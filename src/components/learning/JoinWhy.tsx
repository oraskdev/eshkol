import { getT } from "@/lib/i18n/server";
import { PortalIcon } from "./PortalIcon";

const REASONS = [
  ["files", "הורדה והדפסה", "דפי עבודה, שיעורים ודפי צביעה כקובץ מוכן, עם תשובות ונימוקים."],
  ["book-open", "אוסף אחד לכל מה שאהבתם", "שומרים בלחיצה וממשיכים מאותו מקום בטלפון, בטאבלט או במחשב."],
  ["calendar-days", "תוכנית למידה למשפחה", "בוחרים מה ללמוד ומתי, לכל ילד בנפרד, ומסמנים מה הושלם."],
  ["presentation", "תרגול לקבוצה או לכיתה", "שולחים תרגול עם קוד ורואים את התוצאות במקום אחד."],
] as const;

/** What the free account adds. Only things that work today. */
export async function JoinWhy() {
  const t = await getT();
  return (
    <ul className="join-why">
      {REASONS.map(([icon, title, text]) => (
        <li key={icon}><PortalIcon name={icon} /><div><strong>{t(title)}</strong><span>{t(text)}</span></div></li>
      ))}
    </ul>
  );
}

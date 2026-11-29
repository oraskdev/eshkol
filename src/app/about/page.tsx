import Link from "next/link";
import { PublicShell } from "@/components/ui/PublicShell";
import { getBrand } from "@/lib/classroom";

export const metadata = { title: "על המיזם ופרטיות" };

const POINTS = [
  ["🎟️", "בהזמנה בלבד", "אין הרשמה חופשית. כל משפחה מקבלת קוד אישי חד־פעמי ממנהל הכיתה."],
  ["👨‍👩‍👧", "כל הורה רואה רק את הילד שלו", "הורה מנהל רק את הפרופיל, התמונה וההתקדמות של הילד/ה שלו."],
  ["🖼️", "תמונות נשארות פרטיות", "התמונה המקורית גלויה רק להורה ולמנהל המערכת. בכיתה מוצגת דמות מצוירת בלבד, ורק אם ההורה אישר."],
  ["🚫", "בלי צ׳אט, בלי פרסומות, בלי רכישות", "ילדים לא יכולים לשלוח הודעות זה לזה, ואין שום תוכן חיצוני."],
  ["🌱", "בלי תחרות מביישת", "אין טבלאות דירוג. כל ילד מתקדם בקצב שלו ומקבל חיזוק חיובי."],
  ["🗑️", "מחיקה בכל רגע", "הורה יכול לבקש בכל עת למחוק את התמונה או את כל המידע של הילד/ה."],
  ["📊", "בלי מעקב חיצוני", "אין כלי אנליטיקה של צד שלישי. נאסף רק מידע שימוש בסיסי לשיפור החוויה."],
];

export default async function About() {
  const brand = await getBrand();
  return (
    <PublicShell title={`מה זה ${brand.appNameHe}?`} subtitle={brand.slogan} emoji="🍇" wide>
      <p className="mb-5 text-center text-lg">
        עולם דיגיטלי קסום ופרטי לילדי כיתה {brand.className}: משחקים, סיפורים, משימות מהמורה, חיית מחמד וירטואלית והישגים — במקום אחד בטוח.
      </p>
      <ul className="flex flex-col gap-3">
        {POINTS.map(([emoji, title, text]) => (
          <li key={title} className="flex gap-3 rounded-2xl bg-grape-50 p-3.5">
            <span className="text-3xl">{emoji}</span>
            <span>
              <b className="block text-grape-800">{title}</b>
              <span className="text-ink/75">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/login" className="btn3d btn-sm">כניסה להורים</Link>
        <Link href="/invite" className="btn3d btn-sun btn-sm">קוד הזמנה</Link>
      </div>
    </PublicShell>
  );
}

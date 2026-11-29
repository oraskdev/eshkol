import Link from "next/link";
import { PublicShell } from "@/components/ui/PublicShell";
import { getBrand } from "@/lib/classroom";

export const metadata = { title: "תנאי שימוש" };

export default async function Terms() {
  const b = await getBrand();
  const S = ({ t, children }: { t: string; children: React.ReactNode }) => (
    <section className="mb-5"><h2 className="mb-1 text-xl font-bold text-grape-800">{t}</h2><div className="flex flex-col gap-1.5 text-ink/80">{children}</div></section>
  );
  return (
    <PublicShell title="תנאי שימוש" subtitle={`${b.appNameHe} · ${b.appNameEn}`} emoji="📜" wide>
      <S t="השירות">
        <p>{b.appNameHe} הוא מרחב כיתתי פרטי לילדי כיתה אחת, הוריהם והמחנכת: משחקים לימודיים, סיפורים, משימות והישגים. השירות ניתן בחינם, בהתנדבות, כפי שהוא (AS IS), וללא התחייבות לזמינות רציפה.</p>
      </S>
      <S t="מי רשאי להשתמש">
        <p>רק הורים או אפוטרופוסים של ילדי הכיתה שקיבלו קוד הזמנה אישי, והצוות החינוכי. ילדים משתמשים באפליקציה דרך חשבון ההורה ובאחריותו.</p>
      </S>
      <S t="אחריות ההורה">
        <p>• לשמור על קוד ההזמנה ועל פרטי ההתחברות ולא להעבירם לאחרים.</p>
        <p>• להעלות רק תמונה של ילדכם, ורק אם אתם מוסמכים לאשר זאת.</p>
        <p>• לא להעתיק, לצלם או להפיץ מחוץ לכיתה תכנים, שמות או דמויות של ילדים אחרים.</p>
        <p>• להשגיח על זמן המסך של הילד/ה. מומלץ עד כ־20 דקות ביום.</p>
      </S>
      <S t="התנהגות ותוכן">
        <p>אין באפליקציה צ׳אט בין ילדים ואין תוכן חיצוני. תוכן שמפרסמים המחנכת ומנהל הכיתה מיועד לילדי כיתה א׳. מנהל הכיתה רשאי להסיר תוכן או להשבית חשבון שנעשה בו שימוש לרעה.</p>
      </S>
      <S t="ללא תשלום">
        <p>אין באפליקציה רכישות, מנויים או פרסומות. המטבעות והכוכבים הם וירטואליים בלבד ואין להם ערך כספי.</p>
      </S>
      <S t="פרטיות ומחיקה">
        <p>השימוש כפוף ל<Link href="/privacy" className="underline">מדיניות הפרטיות</Link>. ניתן לבקש מחיקת מידע או סגירת חשבון בכל עת.</p>
      </S>
      <S t="קשר לבית הספר">
        <p>זהו מיזם הורים עצמאי. הוא אינו שירות רשמי של בית הספר, של הרשות המקומית או של משרד החינוך.</p>
      </S>
      <S t="שינויים">
        <p>התנאים עשויים להתעדכן מעת לעת; המשך השימוש לאחר עדכון מהווה הסכמה לתנאים המעודכנים.</p>
      </S>
      <p className="text-center text-sm text-ink/55"><Link href="/privacy" className="underline">מדיניות פרטיות</Link> · <Link href="/" className="underline">דף הבית</Link></p>
    </PublicShell>
  );
}

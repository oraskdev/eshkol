import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ActionForm } from "@/components/ui/ActionForm";
import { publicMetadata, SALES, SITE } from "@/lib/public-site";
import { sendInquiry } from "./sales-actions";

export const metadata = publicMetadata(
  "/", "אפליקציה אישית לכיתה א׳–י״ב | KitaAlef",
  "משחקי היכרות וסיפורים ליסודי, מרחב לביטוי אישי בחטיבה ובתיכון וכלי AI ליצירת תוכן בהנחיית הצוות. גלו מה אפשר לבנות לכיתה שלכם וקבלו הצעה לוועד.",
);

export default function Landing() {
  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Organization", name: "KitaAlef", url: SITE, email: SALES,
        contactPoint: { "@type": "ContactPoint", contactType: "sales", email: SALES, availableLanguage: "he" },
      }) }} />
      <div className="class-home">
        <section className="studio-hero">
          <div className="studio-intro">
            <p className="studio-label">אפליקציה אישית לכיתות א׳–י״ב</p>
            <h1>יש דברים שרק <em>הכיתה שלכם</em> תבין.</h1>
            <p className="market-lead">המשפט מהטיול שכולם זוכרים. החידה שרק החברים יפתרו. ב־KitaAlef אפשר להפוך את הרגעים האלה למשחק, לסיפור או לגיליון כיתתי, עם השמות הפרטיים האמיתיים של התלמידים ובקצב שמתאים לגיל שלהם.</p>
            <div className="market-links">
              <a href="#contact" className="market-button">לקבלת הצעה לכיתה <span aria-hidden>←</span></a>
              <a href="#ages">מה מתאים לגיל שלנו?</a>
            </div>
          </div>
          <div className="studio-art">
            <img src="/class-studio.webp" width="1200" height="800" fetchPriority="high" alt="מחברת יצירה פתוחה עם טיל מנייר בצד אחד וקולאז׳ מוזיקלי בצד השני" />
            <span className="studio-watermark" dir="ltr" aria-hidden="true">KitaAlef</span>
          </div>
        </section>

        <section id="ages" className="studio-section">
          <h2>מה עושים באפליקציה בגיל שלכם?</h2>
          <div className="grade-spread">
            <article className="grade-card primary">
              <header><p>בית ספר יסודי</p><h3>כיתות א׳–ו׳</h3></header>
              <h4>החברים מככבים בהרפתקה</h4>
              <p>בא׳–ג׳ הופכים קלף במשחק הזיכרון ומגלים דמות מוכרת, או מקריאים סיפור יום הולדת שהחוגגת היא הגיבורה שלו. מי שמעדיף כינוי יכול להשתמש בו בתוך הכיתה.</p>
              <p>בד׳–ו׳ אפשר לתת לכיתה להמציא חידות על הטיול האחרון. הצוות בוחר כמה מהן למשימה שבועית, וכל אחד יכול לתרום להישג המשותף.</p>
            </article>
            <article className="grade-card secondary">
              <header><p>חטיבת ביניים ותיכון</p><h3>כיתות ז׳–י״ב</h3></header>
              <h4>הכיתה בוחרת מה יש לה להגיד</h4>
              <p>בחטיבה אפשר לפתוח גיליון כיתתי בשאלה ״איזה שיר הייתם בוחרים לפסקול של הטיול?״. התלמידים מציעים שיר וכותבים שורה משלהם. הצוות מרכז את הבחירות ומפרסם גיליון שרק הכיתה יכולה לקרוא.</p>
              <p>בתיכון אפשר לתכנן יחד מדור ראיונות או מהדורת סיום. טור יכול להופיע בשם הפרטי או בכינוי, עם סגנון ונושאים שהתלמידים בוחרים.</p>
            </article>
          </div>
        </section>

        <section className="studio-ai">
          <div><p className="studio-label">יצירה עם בינה מלאכותית</p><h2>איך זיכרון מהטיול הופך לסיפור כיתתי?</h2>
            <p>בכל שכבת גיל אפשר לשלב כלי AI בהקמת המרחב. כשהכלים מופעלים, הצוות מזין נושא ובוחר למי התוכן מיועד. מודל של OpenAI יוצר טיוטה חדשה של סיפור, ברכה או חידון. הצוות קורא אותה ומחליט מה לפרסם.</p>
          </div>
          <figure className="studio-example">
            <figcaption>דוגמה לבקשה שהצוות יכול להזין</figcaption>
            <blockquote>״כתבו תעלומה קצרה שמתחילה בפנס שנשכח בטיול השנתי. תנו לכיתה לבחור איזה רמז לבדוק ראשון.״</blockquote>
            <p>ביסודי אפשר להקריא את הפתיחה במעגל. בתיכון אפשר להזמין את התלמידים לכתוב לה סוף משלהם.</p>
          </figure>
        </section>

        <section className="studio-section family-section">
          <h2>מה משתנה ביום־יום של המשפחות?</h2>
          <div className="family-grid">
            <article><h3>פחות תלות בקבוצות צ׳אט</h3><p>המחנכת יכולה לפרסם הודעה או משימה במקום קבוע. המשפחות יודעות איפה למצוא אותה, גם כשהשיחה בקבוצה כבר המשיכה הלאה. הכניסה בהזמנה והפרסום בידי הצוות.</p><p>אין באפליקציה צ׳אט פרטי בין תלמידים, ואין לה גישה לשיחות בוואטסאפ, באינסטגרם או ברשתות אחרות.</p></article>
            <article><h3>שם מוכר, עם בחירה למשפחה</h3><p>תלמידים יכולים להופיע בשם פרטי או בכינוי. המשפחה בוחרת אם לשתף את הדמות המצוירת עם הכיתה, ואפשר להשתתף גם בלי להעלות תמונה. לכל הורה יש גישה להתקדמות של הילד או הילדה שלו.</p></article>
            <article><h3>מתנה שאפשר לחזור אליה</h3><p>אותו מרחב יכול ללוות את משחק ההיכרות בספטמבר, את ברכות יום ההולדת ואת סיפור הסיום ביוני. לוח חופשות והודעות מהצוות נותנים למשפחות סיבה לחזור גם בין הפעילויות.</p><Link className="market-textlink" href="/class-committee-ideas">עוד רעיונות לוועד הכיתה ←</Link></article>
          </div>
        </section>

        <section id="contact" className="market-contact studio-contact">
          <div><h2>מה הדבר הראשון שהכיתה שלכם תרצה ליצור?</h2>
            <p>כתבו לנו מה הגיל, כמה תלמידים יש בכיתה ומה הייתם רוצים שיקרה השנה. נחזור אליכם במייל עם רעיון מתאים והצעת מחיר. לפנייה הראשונה מספיק לתאר את הכיתה באופן כללי.</p>
            <p>אפשר גם לפנות ישירות</p><a className="market-email" dir="ltr" href={`mailto:${SALES}`}>{SALES}</a>
            <Link href="/about" className="studio-about">איך מקימים את המרחב? ←</Link>
          </div>
          <ActionForm action={sendInquiry} resetOnOk submit="שליחת פנייה ל־KitaAlef" submitClass="market-button">
            <label>האימייל שלכם<input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={200} /></label>
            <label>למי מיועד המרחב?<select name="gradeBand" defaultValue=""><option value="">בחרו שכבת גיל (לא חובה)</option><option value="primary">יסודי · א׳–ו׳</option><option value="secondary">חטיבה ותיכון · ז׳–י״ב</option></select></label>
            <label>מה תרצו לעשות בכיתה?<textarea name="message" rows={3} required maxLength={3000} placeholder="למשל, גיליון סיום שכיתת י״ב תכתוב יחד" /></label>
            <label hidden aria-hidden="true">אתר<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </ActionForm>
        </section>
      </div>
    </SiteFrame>
  );
}

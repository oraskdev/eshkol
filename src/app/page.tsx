import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { GuideLinks } from "@/components/marketing/GuideLinks";
import { findGuide, guides } from "@/lib/activity-guides";
import { ActionForm } from "@/components/ui/ActionForm";
import { publicMetadata, SALES, SITE } from "@/lib/public-site";
import { sendInquiry } from "./sales-actions";

export const metadata = publicMetadata(
  "/", "אפליקציה אישית לכיתה א׳–י״ב | KitaAlef",
  "משחקי היכרות וסיפורים ליסודי, מרחב לביטוי אישי בחטיבה ובתיכון וכלי AI ליצירת תוכן בהנחיית הצוות. גלו מה אפשר לבנות לכיתה שלכם וקבלו הצעה לוועד.",
);

export default async function Landing({ searchParams }: { searchParams: Promise<{ activity?: string }> }) {
  const selected = findGuide((await searchParams).activity);
  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Organization", name: "KitaAlef", url: SITE, email: SALES,
        contactPoint: { "@type": "ContactPoint", contactType: "sales", email: SALES, availableLanguage: "he" },
      }) }} />
      <div className="class-home">
        <section className="studio-hero">
          <div className="studio-intro">
            <p className="studio-label">לוועדי הורים ולצוותי חינוך</p>
            <h1>אפליקציה אישית <em>לכיתה שלכם,</em> מא׳ ועד י״ב</h1>
            <p className="market-lead">יש דברים שרק הכיתה שלכם תבין. המשפט מהטיול שכולם זוכרים. החידה שרק החברים יפתרו. ב־KitaAlef אפשר להפוך את הרגעים האלה למשחק, לסיפור או לגיליון כיתתי, עם השמות הפרטיים האמיתיים של התלמידים ובקצב שמתאים לגיל שלהם.</p>
            <div className="market-links">
              <a href="#contact" className="market-button">לקבלת רעיון והצעת מחיר <span aria-hidden>←</span></a>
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
          <Link className="market-textlink" href="/class-committee-ideas#grades">רעיונות לכל שכבת גיל מא׳ עד י״ב ←</Link>
        </section>

        <section className="studio-section occasion-section">
          <h2>מה אתם מתכננים לכיתה?</h2><p>בחרו אירוע כדי לראות דוגמה שאפשר לנסות או להעביר לשאר הוועד.</p>
          <GuideLinks />
        </section>

        <section className="studio-ai">
          <div><p className="studio-label">יצירה עם בינה מלאכותית</p><h2>איך זיכרון מהטיול הופך לסיפור כיתתי?</h2>
            <p>בכל שכבת גיל אפשר לשלב כלי AI בהקמת המרחב. כשהכלים מופעלים, הצוות מזין נושא ובוחר למי התוכן מיועד. מודל של OpenAI יוצר טיוטה חדשה של סיפור, ברכה או חידון. הצוות קורא אותה ומחליט מה לפרסם.</p>
          </div>
          <figure className="studio-example">
            <figcaption>דוגמה לבקשה שהצוות יכול להזין</figcaption>
            <blockquote>״כתבו תעלומה קצרה שמתחילה בפנס שנשכח בטיול השנתי. תנו לכיתה לבחור איזה רמז לבדוק ראשון.״</blockquote>
            <p><strong>פתיחה לדוגמה</strong> · כשכולם ירדו מהאוטובוס, הפנס הבהב שלוש פעמים. מתחתיו חיכו מפה מקופלת וכרטיס עם ציור של גשר. מה נבדוק קודם?</p>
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

        <section className="studio-section sales-faq"><h2>לפני שמבקשים הצעה</h2>
          <details><summary>כמה עולה להקים אפליקציה לכיתה?</summary><p>המחיר תלוי בפעילות ובהיקף התוכן. ציינו את שכבת הגיל, מספר המשתתפים והאירוע, ונשלח הצעה שאפשר לדון בה בוועד.</p></details>
          <details><summary>כמה עבודה נדרשת מהוועד ומהמחנכת?</summary><p>הוועד בוחר מטרה ואוסף רעיונות כלליים. בשיחת ההקמה נסכם מי מכין את הפעילות הראשונה, מי מזמין את המשפחות ומי מהצוות יאשר תוכן לפני הפרסום.</p></details>
          <details><summary>אפשר לבקש פעילות רק למסיבת הסיום?</summary><p>אפשר לפנות עם אירוע אחד. ספרו לנו מה התאריך ומה תרצו להציג בו, ונבדוק איזו מתכונת מתאימה.</p></details>
          <details><summary>מי רואה את השמות והאם חייבים תמונה?</summary><p>השמות והכינויים של חברי הכיתה מופיעים בתוך המרחב שאליו המשפחות מוזמנות. אפשר להשתתף עם דמות מצוירת ובלי להעלות צילום.</p></details>
        </section>

        <section id="contact" className="market-contact studio-contact">
          <div><h2>מה הדבר הראשון שהכיתה שלכם תרצה ליצור?</h2>
            <p>כתבו לנו מה הגיל, כמה תלמידים יש בכיתה ומה הייתם רוצים שיקרה השנה. במייל הראשון תקבלו רעיון לפעילות, הצעת מחיר להעברה לוועד ופירוט של מה שנצטרך מכם ומהמחנכת. לפנייה הראשונה מספיק לתאר את הכיתה באופן כללי.</p>
            <p>אפשר גם לפנות ישירות</p><a className="market-email" dir="ltr" href={`mailto:${SALES}`}>{SALES}</a>
            <Link href="/about" className="studio-about">איך מקימים את המרחב? ←</Link>
          </div>
          <ActionForm action={sendInquiry} resetOnOk submit="שליחת פנייה ל־KitaAlef" submitClass="market-button">
            <label>האימייל שלכם<input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={200} /></label>
            <label>למי מיועד המרחב?<select key={selected?.slug ?? "general"} name="gradeBand" defaultValue={selected?.band ?? ""}><option value="">בחרו שכבת גיל (לא חובה)</option><option value="primary">יסודי · א׳–ו׳</option><option value="secondary">חטיבה ותיכון · ז׳–י״ב</option></select></label>
            <label>לאיזה אירוע תרצו הצעה?<select key={selected?.slug ?? "general"} name="activity" defaultValue={selected?.slug ?? ""}><option value="">מרחב כיתתי או רעיון אחר</option>{guides.map((g) => <option key={g.slug} value={g.slug}>{g.occasion}</option>)}</select></label>
            <label>מה תרצו לעשות בכיתה?<textarea name="message" rows={3} required maxLength={3000} placeholder="למשל, גיליון סיום שכיתת י״ב תכתוב יחד" /></label>
            <label hidden aria-hidden="true">אתר<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </ActionForm>
        </section>
      </div>
    </SiteFrame>
  );
}

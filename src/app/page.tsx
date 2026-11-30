import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { ActionForm } from "@/components/ui/ActionForm";
import { publicMetadata, SALES, SITE } from "@/lib/public-site";
import { sendInquiry } from "./sales-actions";

export const metadata = publicMetadata("/", "אפליקציה לכיתה ורעיונות לוועד הורים | KitaAlef", "מחפשים פעילות גיבוש או מתנה מקורית לכיתה? צרו מרחב פרטי עם משחקי היכרות, סיפורים וימי הולדת. פנו ל־KitaAlef לקבלת הצעה לכיתה שלכם.");

const experiences = [
  ["משחק היכרות", "מי מסתתר בכרטיס?", "במשחק הזיכרון הופכים שני קלפים ומחפשים זוג. על הקלפים מופיעות דמויות מצוירות של חברי הכיתה, בהתאם לבחירת ההורים."],
  ["יום הולדת", "היום הסיפור עליי", "לכבוד יום ההולדת אפשר להכין סיפור קצר שבו ילד או ילדת יום ההולדת יוצאים להרפתקה, ולהקריא אותו יחד בכיתה."],
  ["משימה כיתתית", "כמה כוכבים נאסוף יחד?", "המורה בוחרת משימה, כל ילד משתתף בקצב שלו, והכוכבים מצטרפים לסכום כיתתי משותף."],
];

export default function Landing() {
  return (
    <SiteFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Organization", name: "KitaAlef", url: SITE, email: SALES,
        contactPoint: { "@type": "ContactPoint", contactType: "sales", email: SALES, availableLanguage: "he" },
      }) }} />
      <section className="market-hero">
        <div>
          <p className="market-kicker">אפליקציה פרטית לכיתה שלכם</p>
          <h1>מה אם החברים מהכיתה היו <em>גיבורי המשחק?</em></h1>
          <p className="market-lead">ועד ההורים יכול להעניק לילדים עולם משחק משלהם. החברים מופיעים כדמויות מצוירות, יום הולדת הופך לסיפור, ולכל משפחה יש הזמנה אישית.</p>
          <div className="market-links"><a href="#contact" className="market-button">לקבלת הצעה לכיתה שלנו <span aria-hidden>←</span></a><Link href="/class-committee-ideas">לרעיונות לפעילות</Link></div>
        </div>
        <img src="/class-adventure.webp" width="1200" height="800" fetchPriority="high" alt="טיל צבעוני מנייר ממריא מתוך מחברת פתוחה" />
      </section>
      <section className="market-section">
        <h2>מה הילדים יכולים לעשות בעולם הכיתתי?</h2>
        <div className="market-cards">{experiences.map(([label, title, text]) => (
          <article key={title}><p className="market-kicker">{label}</p><h3>{title}</h3><p>{text}</p></article>
        ))}</div>
        <Link className="market-textlink" href="/about">איך מקימים מרחב פרטי למשפחות הכיתה? ←</Link>
      </section>
      <section id="contact" className="market-contact">
        <div><h2>איזו הרפתקה נכין לכיתה שלכם?</h2>
          <p>ספרו לנו באיזו שכבה מדובר ומה אתם מתכננים. נחזור אליכם במייל עם אפשרויות והצעת מחיר שמתאימה לכיתה.</p>
          <p>מעדיפים לכתוב ישירות?</p><a className="market-email" dir="ltr" href={`mailto:${SALES}`}>{SALES}</a>
        </div>
        <ActionForm action={sendInquiry} resetOnOk submit="שליחת פנייה ל־KitaAlef" submitClass="market-button">
          <label>האימייל שלכם<input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={200} /></label>
          <label>מה תרצו לעשות בכיתה?<textarea name="message" rows={3} required maxLength={3000} placeholder="למשל, משחק היכרות לפתיחת השנה בכיתה ב׳" /></label>
          <label hidden aria-hidden="true">אתר<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </ActionForm>
      </section>
    </SiteFrame>
  );
}

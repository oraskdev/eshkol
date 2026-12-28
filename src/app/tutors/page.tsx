import Link from "next/link";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { breadcrumbLd, publicMetadata, SITE } from "@/lib/public-site";
import { getT } from "@/lib/i18n/server";
import { localizedMetadata } from "@/lib/i18n/metadata";
import { localePath, NUMBER_LOCALE } from "@/lib/i18n/config";
import { publicTutorCount } from "@/lib/tutors/ads";
import { Board } from "@/components/tutors/Board";
import { learner } from "@/lib/learning/access";
import { boardOpen, boardView, readFilters } from "@/lib/tutors/board";
import { SUBJECTS } from "@/lib/tutors/options";
import { utmToken } from "@/lib/growth/signals";
import s from "@/components/tutors/tutors.module.css";

// The private tutors board. Until the owner opens it to parents this page only invites tutors,
// and nothing about a tutor is shown except how many joined. Fully translated (TRANSLATED_PATHS).
const PATH = "/tutors";
const FAQ = [
  ["איך לכתוב מודעה לשיעורים פרטיים?", "ציינו למי מתאים השיעור, תארו משימה אחת והסבירו איך תבדקו מה התלמיד הבין. השאירו שמות תלמידים, מספרי טלפון וקישורים מחוץ לתיאור."],
  ["מי יכול להצטרף?", "כל מי שמלאו לו 18 ומלמד בעצמו: מורים, גננות, סטודנטים ומדריכים. לא חייבים תעודת הוראה, אבל כל מה שכתוב במודעה צריך להיות נכון."],
  ["אפשר ללמד בשפה שאינה עברית?", "כן. אפשר לכתוב את המודעה וללמד בעברית, בערבית, ברוסית, באנגלית, בצרפתית, באמהרית, בספרדית או באוקראינית."],
  ["צריך לגור בעיר מסוימת?", "לא. אפשר ללמד בכל יישוב בישראל, אצלכם או אצל התלמיד, וגם בזום מכל מקום."],
  ["מתי הלוח נפתח להורים?", "כשיהיו בו מספיק מורים, ובראשם מורים להכנה לכיתה א׳. מי שסימן זאת בטופס יקבל על כך אימייל אחד."],
] as const;
export async function generateMetadata() {
  const open = await boardOpen();
  return localizedMetadata(PATH, (t) => open
    ? publicMetadata(PATH, t("מורים פרטיים לפי מקצוע, כיתה ועיר | KitaAlef"), t("מוצאים מורה פרטי להכנה לכיתה א׳, קריאה, חשבון, אנגלית ועוד, בעיר שלכם או בזום, ופונים אליו דרך האתר בחינם."))
    : publicMetadata(
      PATH,
      t("מורים פרטיים: פרסום שיעורים פרטיים בחינם | KitaAlef"),
      t("מורים פרטיים יכולים לפרסם מודעה בחינם. קראו דוגמאות לתיאור שיעור הכנה לכיתה א׳ ושיעור חשבון, ובדקו אילו פרטים יראו ההורים."),
    ),
  );
}

export default async function Tutors({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = await getT();
  const [count, query, view, account] = await Promise.all([publicTutorCount(), searchParams, boardView(), learner()]);
  const preview = view === "preview" && query.preview === "1", open = view === "open" || preview;
  const faq = open ? FAQ.filter(([q]) => q !== "מתי הלוח נפתח להורים?") : FAQ;
  const channel = utmToken(query.utm_source);
  const join = "/tutors/join" + (channel ? "?utm_source=" + channel : "");
  const url = SITE + localePath(t.locale, PATH);
  const ld = [
    { "@context": "https://schema.org", "@type": "WebPage", name: t(open ? "מורים פרטיים" : "מורים פרטיים: הצטרפות בחינם"), url, inLanguage: t.locale },
    breadcrumbLd([[t("בית"), localePath(t.locale, "/")], [t("מורים פרטיים"), localePath(t.locale, PATH)]]),
    { "@context": "https://schema.org", "@type": "FAQPage", url, inLanguage: t.locale, mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: t(q), acceptedAnswer: { "@type": "Answer", text: t(a) } })) },
  ];
  return (
    <SiteFrame>
      <article className={"library " + s.page}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
        <nav aria-label={t("נתיב ניווט")}><Link href="/">{t("בית")}</Link></nav>
        {open ? <>
          <header className={s.hero}>
            <h1>{t("מורים פרטיים")}</h1>
            <p>{t("מחפשים לפי תחום, כיתה, עיר ושפה, ופונים למורה דרך האתר. הכול בחינם.")}</p>
            {preview && <p className={s.hint}>{t("תצוגה מקדימה: רק מנהלי האתר רואים את הלוח עד שהוא ייפתח להורים.")}</p>}
          </header>
          <Board t={t} filters={readFilters(query)} page={Math.trunc(Number(query.page)) || 1} member={!!account} preview={preview} />
          <section aria-labelledby="teach">
            <h2 id="teach">{t("מלמדים בעצמכם?")}</h2>
            <p>{t("ממלאים מהטלפון בכמה דקות. כבר יש לכם מודעה? אפשר להדביק אותה.")}</p>
            <Link className="market-button" href={join} prefetch={false}>{t("אני מורה, להצטרפות")}</Link>
          </section>
        </> :
        <header className={s.hero}>
          <h1>{t("מורים פרטיים: הצטרפות בחינם")}</h1>
          <p>{t("אנחנו פותחים לוח של מורים פרטיים לכל הכיתות והמקצועות, ומתחילים בהכנה לכיתה א׳. ההרשמה למורים כבר פתוחה. להורים הלוח ייפתח כשיהיו בו מספיק מורים.")}</p>
          {count !== null && <p className={s.count}>{t("מודעות מוכנות לפרסום")} <strong>{count.toLocaleString(NUMBER_LOCALE[t.locale])}</strong></p>}
          <Link className="market-button" href={join} prefetch={false}>{t("אני מורה, להצטרפות")}</Link>
          <p className={s.hint}>{t("ממלאים מהטלפון בכמה דקות. כבר יש לכם מודעה? אפשר להדביק אותה.")}</p>
        </header>}

        <section aria-labelledby="how">
          <h2 id="how">{t(open ? "איך מצטרפים כמורים" : "איך זה עובד")}</h2>
          <ol>
            <li>{t("ממלאים מה מלמדים, לאילו כיתות, איפה, באילו שפות ובאיזה מחיר.")}</li>
            <li>{t("פותחים חשבון חינמי ומאשרים את האימייל.")}</li>
            <li>{t("אנחנו קוראים את המודעה, בדרך כלל תוך 48 שעות, ושולחים תשובה באימייל.")}</li>
            <li>{t(open ? "המודעה מופיעה בלוח, והורים פונים אליכם דרך האתר." : "כשהלוח נפתח להורים, המודעה מופיעה בו והורים פונים אליכם דרך האתר.")}</li>
          </ol>
        </section>

        <section aria-labelledby="lesson-examples" className={s.examples}>
          <h2 id="lesson-examples">{t("דוגמאות לתיאור שיעור פרטי")}</h2>
          <p>{t("אלה דוגמאות להמחשה. בחרו פעילות שאתם באמת מלמדים ותארו אותה במילים שלכם.")}</p>
          <details open>
            <summary>{t("הכנה לכיתה א׳ · כמה כפתורים יש?")}</summary>
            <blockquote>{t("בשיעור ההכנה לכיתה א׳ נצייר חמישה כפתורים בשורה ונמנה אותם יחד. נצייר אותם שוב במעגל. נשאל אם הכמות השתנתה ונבדוק בהתאמה של כל כפתור בשורה לכפתור במעגל.")}</blockquote>
            <p>{t("איך בודקים? בכל ציור יש חמישה כפתורים. אחרי שמחברים את הזוגות לא נשאר כפתור בודד.")}</p>
          </details>
          <details>
            <summary>{t("חשבון לכיתה ד׳ · חלוקה עם שארית")}</summary>
            <blockquote>{t("בשיעור חשבון לכיתה ד׳ נחלק 17 קלפים בין ארבעה שחקנים. נחלק בכל סבב קלף אחד לכל שחקן. נבדוק כמה קיבל כל אחד, כמה נשארו ולמה אי אפשר להשלים עוד סבב.")}</blockquote>
            <p>{t("איך בודקים? ארבעה סבבים מחלקים 16 קלפים. לכל שחקן יש ארבעה קלפים ונשאר קלף אחד. לעוד סבב דרושים ארבעה.")}</p>
          </details>
        </section>

        <section aria-labelledby="subjects">
          <h2 id="subjects">{t("באילו תחומים אפשר ללמד")}</h2>
          <ul className={s.subjects}>{Object.values(SUBJECTS).map((name) => <li key={name}>{t(name)}</li>)}</ul>
          <p>{t("מהגן ועד התיכון, וגם לסטודנטים ולמבוגרים.")}</p>
        </section>

        <section aria-labelledby="visible">
          <h2 id="visible">{t("מה יראו באתר")}</h2>
          <ul>
            {!open && <li>{t("עד פתיחת הלוח יוצג רק מספר המודעות הזמינות, החל מעשר מודעות.")}</li>}
            <li>{t(open ? "לכולם: תחום, כיתות, עיר, זום או פנים אל פנים, שפות ומחיר." : "אחרי הפתיחה, לכולם: תחום, כיתות, עיר, זום או פנים אל פנים, שפות ומחיר.")}</li>
            <li>{t(open ? "רק למי שנרשם לאתר: שם לתצוגה ותיאור." : "אחרי הפתיחה, רק למי שנרשם לאתר: שם לתצוגה ותיאור.")}</li>
            <li>{t("האימייל שלכם לא יוצג בשום שלב.")}</li>
          </ul>
          <p>{t("אפשר לתקן או להסיר את המודעה בכל רגע.")}</p>
        </section>

        <section aria-labelledby="price">
          <h2 id="price">{t("כמה זה עולה")}</h2>
          <p>{t("חינם לפחות עד חצי שנה אחרי הפתיחה להורים. לא מבקשים כרטיס אשראי. אם יהיה תשלום בהמשך, נודיע 30 יום מראש, ואיש לא יחויב בלי לבחור בכך.")}</p>
        </section>

        <section aria-labelledby="faq">
          <h2 id="faq">{t("שאלות נפוצות")}</h2>
          {faq.map(([q, a]) => <div key={q}><h3>{t(q)}</h3><p>{t(a)}</p></div>)}
        </section>

        {!open && <section aria-labelledby="parents">
          <h2 id="parents">{t("מחפשים מורה?")}</h2>
          <p>{t("הלוח עוד לא נפתח להורים. בינתיים יש באתר חומרים חינמיים לתרגול בבית:")}</p>
          <ul>
            <li><Link href="/parents/gan-hova">{t("הכנה לכיתה א׳ בבית")}</Link></li>
            <li><Link href="/worksheets">{t("דפי עבודה")}</Link></li>
            <li><Link href="/learn">{t("ספריית השיעורים")}</Link></li>
          </ul>
        </section>}
        <p className={s.hint}>{t("KitaAlef קורא את נוסח המודעה בלבד, ואינו בודק תעודות, ניסיון או המלצות של מורים.")}</p>
      </article>
    </SiteFrame>
  );
}

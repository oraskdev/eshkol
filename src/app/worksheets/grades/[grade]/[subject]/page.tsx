import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFrame } from "@/components/marketing/SiteFrame";
import { gradePath, SPACE_GRADES } from "@/lib/learning/grade-pages";
import { gradeSubjectPages, gradeSubjectSheets } from "@/lib/learning/grade-subjects";
import { SITE, publicMetadata } from "@/lib/public-site";

// Hebrew landing pages for "דפי עבודה בחשבון לכיתה ב׳" style searches.
export const generateStaticParams = () =>
  gradeSubjectPages().map((p) => ({ grade: p.grade.slug, subject: p.subject.slug }));
export const dynamicParams = false;

const spaceChallenges: Record<string, { question: string; hint: string; solution: string }> = {
  "4": {
    question: "איך מדגימים שנה בעזרת כדור ומנורה?",
    hint: "המנורה מייצגת את השמש. סמנו נקודת התחלה ליד המנורה. האם מספיק לסובב את הכדור ביד במקום?",
    solution: "כדי להדגים שנה מעבירים את הכדור מסביב למנורה עד שחוזרים לנקודת ההתחלה. סיבוב הכדור ביד מדגים סיבוב סביב הציר.",
  },
  "5": {
    question: "האם שלוש שנים בנוגה ארוכות משנה במאדים?",
    hint: "שנה בנוגה נמשכת כ־225 ימי ארץ ובמאדים כ־687 ימי ארץ. השוו בעזרת חיבור חוזר.",
    solution: "שלוש פעמים 225 הן 675 ימי ארץ. לפי הערכים המעוגלים חסרים עוד 12 ימים כדי להגיע לשנה במאדים.",
  },
  "6": {
    question: "מתי אפשר לדעת בוודאות שהושלמה שנה בדגם?",
    hint: "הדגם חוזר לסימון בכל 88 ימים. הצטרפתם לצפייה 20 ימים לפני חזרה לסימון. כמה זמן נדרש כדי לראות הקפה שלמה מהסימון ועד אליו?",
    solution: "צריך לצפות 108 ימים. תחילה מחכים 20 ימים עד לסימון, ואז סופרים 88 ימים נוספים עד החזרה הבאה.",
  },
};

const studyChallenges: Record<string, { question: string; hint: string; solution: string }> = {
  "4": {
    question: "איך שואלים על מקום בלי לגלות אותו בשאלה?",
    hint: "בכיתה שלנו מניחים עבודות גמורות במגש הכחול. מה אפשר לשאול במקום ״האם שמים עבודות במגש הכחול?״",
    solution: "לאן מעבירים עבודה גמורה ומה צבע הכלי? הפכו את הכרטיסייה ובדקו אם זכרתם גם את המגש וגם את הצבע הכחול.",
  },
  "5": {
    question: "כמה תשובות זכרנו בלי עזרה?",
    hint: "פתרתם נכון תשע כרטיסיות. בשלוש מהן ביקשתם רמז. כמה הצלחתם לפתור בלי רמז, ואילו כדאי לבדוק שוב?",
    solution: "שש כרטיסיות נפתרו בלי רמז. נבדוק שוב את השלוש שבהן קיבלנו עזרה וננסה לענות לפני שנקבל רמז.",
  },
  "6": {
    question: "איך בודקים אם הסבר מלא גם כשהמילים שונות?",
    hint: "במפתח כתוב שסוגרים את הקופסה כדי שהחלקים לא יתפזרו. עניתם ״שמים את המכסה כדי שכל החלקים יישארו בפנים״. מה נשווה?",
    solution: "נבדוק את הפעולה ואת המטרה. המכסה סוגר את הקופסה והשארת החלקים בפנים מונעת פיזור. שני הרעיונות נשמרו.",
  },
  "10": {
    question: "איך מזהים פער בין תחושת שליטה לתוצאה?",
    hint: "ציפיתם להצליח בשבע שאלות מתוך שמונה. בשש עניתם נכון, אבל בשתיים מהן רק אחרי רמז. בכמה שאלות טעיתם בתחזית אם היעד היה מענה עצמאי?",
    solution: "רק ארבע תשובות היו עצמאיות. ציפיתם לשבע ולכן הפער הוא שלוש שאלות. בפעם הבאה הגדירו מראש מה נחשב הצלחה.",
  },
  "11": {
    question: "באיזה נושא מתחילים לחזור כשמספר הטעויות זהה?",
    hint: "טעיתם פעמיים בזיהוי טענה מתוך חמש שאלות ופעמיים בניסוח מסקנה מתוך עשר שאלות. התחילו בתחום ששיעור הטעויות בו גבוה יותר.",
    solution: "בזיהוי טענה שיעור הטעויות הוא ארבעים אחוזים ובניסוח מסקנה עשרים אחוזים. לפי הכלל מתחילים בזיהוי טענה.",
  },
  "12": {
    question: "איך בודקים אם אפשר להסביר פתרון גם בבגרות?",
    hint: "אתמול פתרתם תרגיל בעזרת פתרון לדוגמה. הציעו בדיקה שתבחין בין זכירת המספרים לבין הבנת הבחירה בדרך הפתרון.",
    solution: "פתרו בלי מחברת שאלה חדשה עם אותו עיקרון ונתונים אחרים. בדקו בנפרד את נימוק הבחירה ואת החישוב. הצלחה בשאלה אחת עדיין אינה מבטיחה הצלחה בבחינה.",
  },
  "7": {
    question: "איך בונים שאלה שאינה מגלה את התשובה?",
    hint: "בסיכום כתוב שהאימון הועבר לאולם בגלל הגשם. שנו את השאלה האם האימון הועבר לאולם כך שתבדוק גם את המקום וגם את הסיבה.",
    solution: "לאן הועבר האימון ומדוע? אחרי ניסיון בלי הסיכום בדקו בנפרד אם ציינתם את האולם ואת הגשם.",
  },
  "8": {
    question: "איך מחלקים חזרות בין ימים פנויים?",
    hint: "כבר תרגלתם ביום שני. נותרו שלישי, רביעי וחמישי. בחרו עוד שני מועדים כך שהפער הראשון יהיה ארוך מהשני.",
    solution: "רביעי וחמישי. משני לרביעי עוברים יומיים ומרביעי לחמישי יום אחד. זהו פתרון לאילוץ הלוח בתרגיל.",
  },
  "9": {
    question: "מתי אותו ציון מסתיר שינוי בלמידה?",
    hint: "בכל אחת משתי בדיקות עניתם נכון על שישה פריטים. בראשונה נזקקתם לשני רמזים בשני פריטים שונים ובשנייה לא נעזרתם ברמזים. השוו הצלחות עצמאיות.",
    solution: "בראשונה ארבע תשובות עצמאיות ובשנייה שש. כדי להשוות את רמת השליטה צריך לבדוק גם אם השאלות היו דומות בקושי.",
  },
};

const barChallenges: Record<string, { question: string; hint: string; solution: string }> = {
  "4": {
    question: "איך יודעים כמה ספרים מייצגת עמודה?",
    hint: "בעמודה של ספרי הרפתקאות יש חמש משבצות. כל משבצת מציינת שתי השאלות. ציירו לידה עמודה לספרי שירה שהושאלו שש פעמים. מה הפער?",
    solution: "העמודות בגובה חמש ושלוש משבצות. ההפרש הוא שתי משבצות, כלומר ארבע השאלות.",
  },
  "5": {
    question: "כיצד משחזרים גובה של עמודה חסרה?",
    hint: "במשתלה נמכרו בסך הכול עשרים וארבעה שתילים משני סוגים. עמודת הנענע בגובה ארבע משבצות, וכל משבצת מציינת שלושה שתילים. נסו לשחזר את עמודת המרווה.",
    solution: "נמכרו שנים עשר שתילי נענע. נותרו שנים עשר שתילי מרווה, ולכן גם העמודה שלהם בגובה ארבע משבצות.",
  },
  "6": {
    question: "מתי העמודה הנמוכה מייצגת מספר גדול יותר?",
    hint: "בתרשים אחד כל משבצת מייצגת שלושה נוסעים ובשני כל משבצת מייצגת חמישה. האם שבע משבצות בתרשים הראשון מייצגות יותר מחמש בשני?",
    solution: "בראשון עשרים ואחד נוסעים ובשני עשרים וחמישה. בסולם משותף של נוסע אחד למשבצת העמודה השנייה תהיה גבוהה בארבע משבצות.",
  },
};

type Props = { params: Promise<{ grade: string; subject: string }> };

async function load(params: Props["params"]) {
  const { grade, subject } = await params;
  const page = gradeSubjectPages().find((p) => p.grade.slug === grade && p.subject.slug === subject);
  if (!page) notFound();
  const sheets = gradeSubjectSheets(page.grade.band, page.subject.label);
  const heading = `דפי עבודה ${page.subject.phrase(page.grade.band)} ${page.grade.name}`;
  const scienceWithSpace = subject === "science" && SPACE_GRADES.some(slug => slug === grade);
  const triangle = sheets.find(sheet => sheet.slug === "triangle-altitudes");
  return { ...page, sheets, heading, scienceWithSpace, triangle };
}

const arabicReading: Record<string, { question: string; sentence: string; solution: string }> = {
  "10": {
    question: "איזו מילה מראה שהספרים מיועדים לכל תלמיד?",
    sentence: "لكل طالب حق اختيار كتاب من المكتبة.",
    solution: "המילה كل כוללת כל תלמיד. בפתיחה לכל תלמיד, האות ل מציינת למי ניתנת הזכות לבחור ספר מהספרייה.",
  },
  "11": {
    question: "למה חוזר הכינוי בסוף המשפט על התערוכה?",
    sentence: "زار الطلاب المعرض وكتبوا تقريرا عنه.",
    solution: "הכינוי ه במילה عنه מתייחס לתערוכה, المعرض, שהיא שם בזכר בערבית. התלמידים ביקרו בתערוכה וכתבו עליה דוח.",
  },
  "12": {
    question: "האם מותר להגיש ארבע הצעות לעיתון?",
    sentence: "يمكن لكل طالب تقديم ثلاثة اقتراحات على الأكثر.",
    solution: "לא. הביטוי على الأكثر מציב גבול עליון של שלוש הצעות. אילו היה כתוב على الأقل, שלוש היו המינימום וגם ארבע היו אפשריות.",
  },
};

const calendarCases: Record<string, { question: string; hint: string; solution: string }> = {
  "7": {
    question: "כמה דפים צריך ליומן חודשי של שנתיים?",
    hint: "השנים הן 2 ו־3 במחזור. בשנה 2 יש 12 חודשים ובשנה 3 יש 13. דנה קנתה 24 דפים. האם יישאר דף לכריכה אחרי שתקצה דף לכל חודש?",
    solution: "לחודשים עצמם צריך 25 דפים, וכריכה דורשת דף נוסף. כדי להשלים את היומן עם הכריכה חסרים לדנה שני דפים.",
  },
  "8": {
    question: "האם שלוש שנים רצופות תמיד מכילות אותו מספר חודשים?",
    hint: "בשנים 6 ו־8 יש 13 חודשים בכל שנה. בשנים 7 ו־9 יש 12 בכל שנה. השוו את השנים 6 עד 8 לשנים 7 עד 9 בלי לחשב שני סכומים מלאים.",
    solution: "השנים 7 ו־8 משותפות לשתי הקבוצות. כשמחליפים את שנה 6 בשנה 9 מאבדים חודש אחד, ולכן המספר משתנה מ־38 ל־37.",
  },
  "9": {
    question: "מה אפשר להסיק מ־62 חודשים בחמש שנים?",
    hint: "בארכיון יש תיק לכל חודש בחמש שנים רצופות. בשנה פשוטה יש 12 חודשים ובמעוברת 13. כמה מהשנים מעוברות? האם הסכום קובע את שנת ההתחלה?",
    solution: "בחמש שנים פשוטות היו 60 חודשים. שני החודשים העודפים מעידים על שתי שנים מעוברות. גם בשנים 2 עד 6 וגם בשנים 3 עד 7 המעוברות הן 3 ו־6, ולכן ההתחלה אינה נקבעת.",
  },
};

const civicsCases: Record<string, { question: string; hint: string; solution: string }> = {
  "5": {
    question: "איך שומעים גם את מי שלא מדבר באספה?",
    hint: "הכיתה בוחרת משחק לטיול. רק מי שרוצה לדבר מול כולם הציע משחק. הציעו עוד דרך לאסוף רעיונות לפני הבחירה.",
    solution: "אפשר להניח תיבה לפתקים בלי שמות ולקרוא את ההצעות לפני ההצבעה. כך אפשר להציע משחק בלי לדבר מול קהל.",
  },
  "6": {
    question: "מה מותר ללמוד מסקר שבו השתתף רק חלק מהכיתה?",
    hint: "מתוך 30 תלמידים השיבו 12 לסקר על הארכת ההפסקה. תשעה תמכו ושלושה התנגדו. האם רוב הכיתה תומך בהצעה?",
    solution: "יש רוב בקרב המשיבים בלבד. 18 תלמידים לא השיבו. כדי לדעת שיש רוב בכיתה צריך לשמוע על תמיכה של לפחות 16 תלמידים, ולכן חסרים לפחות שבעה תומכים.",
  },
};

export async function generateMetadata({ params }: Props) {
  const { path, grade, subject, sheets, heading, scienceWithSpace, triangle } = await load(params);
  return publicMetadata(
    path,
    `${heading} להדפסה – חינם, עם פתרונות | KitaAlef`,
    triangle
      ? `${sheets.length} ${heading} בעברית להדפסה עם פתרונות. בוחרים דף ברמה אחת או מתרגלים בארבע רמות באותו דף. בתרגול ההעמקה מוצאים גובה מחוץ למשולש ומשווים שטחים.`
      : subject.slug === "arabic" && arabicReading[grade.slug]
      ? `${sheets.length} ${heading} עם פתרונות. ${arabicReading[grade.slug].question} תרגול הבנת הנקרא בערבית ספרותית, כינויים ומילות יחס.`
      : subject.slug === "hebrew-calendar"
      ? `${sheets.length} ${heading} עם פתרונות. ${calendarCases[grade.slug].question} מתרגלים ספירת חודשים, שנים מעוברות וחישובי מולד.`
      : subject.slug === "civics"
      ? `${sheets.length} ${heading} עם פתרונות. ${civicsCases[grade.slug].question} מתרגלים קבלת החלטות במועצת התלמידים, פרטיות והשתתפות בבחירות.`
      : subject.slug === "space-science"
      ? `${sheets.length} ${heading} עם פתרונות. ${spaceChallenges[grade.slug].question} חוקרים את מופעי הירח ומשווים אורכי שנים בכוכבי הלכת.`
      : scienceWithSpace
      ? `${sheets.length} ${heading} להדפסה עם פתרונות ברמות שונות. מתרגלים תצפית, השוואה והסקת מסקנות. התחילו בהשוואת זמני הקפה סביב השמש.`
      : subject.slug === "study-skills" && Number(grade.slug) <= 6
      ? `${sheets.length} ${heading} עם פתרונות. ${studyChallenges[grade.slug].question} מכינים כרטיסיות חזרה ומתרגלים בדיקה עצמית בלי רמז.`
      : subject.slug === "study-skills" && Number(grade.slug) >= 10
      ? `${sheets.length} ${heading} עם פתרונות. ${studyChallenges[grade.slug].question} מתרגלים הערכה עצמית ובחירת נושאים לחזרה לפני מבחן.`
      : subject.slug === "study-skills"
      ? `${sheets.length} ${heading} עם פתרונות. ${studyChallenges[grade.slug].question} מתרגלים שליפה מהזיכרון, תכנון חזרות וניתוח טעויות.`
      : subject.slug === "statistics"
      ? `${sheets.length} ${heading} עם פתרונות. ${barChallenges[grade.slug].question} מתרגלים קריאת צירים, השוואת כמויות ובדיקת מסקנות.`
      : path === "/worksheets/grades/1/measurement"
      ? `${sheets.length} דפי עבודה לכיתה א׳ עם פתרונות. משווים סרטים, מודדים אורך בקוביות, מתקנים רווחים וחפיפות, קוראים שעון ומכירים את לוח השנה.`
      : path === "/worksheets/grades/3/geometry"
      ? `${sheets.length} דפי גאומטריה לכיתה ג׳ להדפסה עם פתרונות. מחשבים היקף, משלימים צלע חסרה, משווים שטחים על רשת משבצות ומזהים זוויות ישרות.`
      : path === "/worksheets/grades/9/holidays"
      ? `${sheets.length} דפי עבודה לכיתה ט׳ עם פתרונות. משווים בין ראשי השנים במשנה, מתחקים אחר שליחי החודשים ומשחזרים את מסלול המשואות לקראת החגים.`
      : path === "/worksheets/grades/1/science"
      ? `${sheets.length} ${heading} להדפסה. חוקרים שורשים, ממיינים עלים ומשווים עצים בעונות השנה. ארבע רמות בכל דף, עם תצוגה מקדימה ופתרונות להורים ולמורים.`
      : `${sheets.length} ${heading} להדפסה. כל דף בארבע רמות קושי, מבסיסי ועד העמקה, עם פתרונות מלאים להורה ולמורה. חינם, מוכן ל-PDF.`,
  );
}

export default async function Page({ params }: Props) {
  const { grade, subject, path, sheets, heading, scienceWithSpace, triangle } = await load(params);
  const reading = subject.slug === "arabic" && arabicReading[grade.slug];
  const calendar = subject.slug === "hebrew-calendar" && calendarCases[grade.slug];
  const civics = subject.slug === "civics" && civicsCases[grade.slug];
  const space = subject.slug === "space-science" && spaceChallenges[grade.slug];
  const study = subject.slug === "study-skills" && studyChallenges[grade.slug];
  const challenge = subject.slug === "statistics" && barChallenges[grade.slug];
  const siblings = gradeSubjectPages().filter((p) => p.grade.slug === grade.slug && p.subject.slug !== subject.slug);
  const sameSubject = gradeSubjectPages().filter((p) => p.subject.slug === subject.slug && p.grade.slug !== grade.slug);
  return (
    <SiteFrame>
      <article className="library">
        <nav aria-label="נתיב ניווט">
          <Link href="/">בית</Link> / <Link href="/worksheets">דפי עבודה</Link> /{" "}
          <Link href={gradePath(grade)}>{grade.name.replace(/^ל/, "")}</Link> / {subject.label}
        </nav>
        <header className="hub-banner">
          <h1>{heading} להדפסה</h1>
          {triangle ? (
            <p>
              באוסף בעברית יש {sheets.length} דפי עבודה עם תצוגה מקדימה ופתרונות להדפסה.
              ב־{sheets.filter(sheet => sheet.levels.length === 4).length} דפים מתרגלים בארבע רמות.
              ב־{sheets.filter(sheet => sheet.levels.length === 1).length} דפים מתמקדים ברמה אחת.
            </p>
          ) : scienceWithSpace || space ? (
            <p>
              {sheets.length} דפים חינמיים עם תצוגה מקדימה ופתרונות להדפסה.
              ב־{sheets.filter(sheet => sheet.levels.length === 4).length} מהם יש ארבע רמות באותו דף.
              בשאר הדפים מתמקדים ברמה אחת.
            </p>
          ) : (
            <p>
              {sheets.length} דפים חינמיים. בכל דף ארבע רמות: בסיסי, ביניים, יישום והעמקה, כך שאפשר להתחיל מהקל
              ולהתקדם, או לתת לכל ילד את הרמה המתאימה לו. לכל דף יש פתרונות מלאים, תצוגה מקדימה והורדה כ-PDF.
            </p>
          )}
        </header>
        {triangle && (
          <section aria-labelledby="outside-altitude">
            <h2 id="outside-altitude">איך מוצאים גובה כשהוא מחוץ למשולש?</h2>
            <p>
              המשיכו את קו הבסיס והורידו אליו אנך מהקודקוד שמולו.
              אם אורך הבסיס 12 ס״מ והגובה 6 ס״מ, מה שטח המשולש?
            </p>
            <details>
              <summary>בדיקת התשובה</summary>
              <p>מחצית המכפלה של 12 ב־6 היא 36 סמ״ר. המשך הקו עוזר למצוא את הגובה ואינו מאריך את בסיס המשולש.</p>
            </details>
            <p>
              <Link href={"/learn/" + triangle.topic}>הסבר על שטח משולש בעזרת מלבן</Link>
              {" · "}
              <Link href={"/worksheets/" + triangle.slug}>דף {triangle.levels[0]} על גובה במשולש קהה זווית</Link>
            </p>
          </section>
        )}
        {scienceWithSpace && (
          <section aria-labelledby="orbit-activities">
            <h2 id="orbit-activities">איך מודדים שנה בכוכב לכת אחר?</h2>
            <p>
              כדי להבחין בין חציית סימון להשלמת הקפה, סמנו זמנים ב<Link href="/worksheets/orbit-log-g46">יומן התצפית בכוכב חמה</Link>.
              כדי לבדוק אם רמז אחד מספיק לזיהוי כוכב לכת, השוו בין <Link href="/worksheets/orbit-labels-g46">לוחות השנה בתערוכה</Link>.
            </p>
            <Link href={gradePath(grade) + "/space-science"}>עוד דפי מדע וחלל {grade.name}</Link>
          </section>
        )}
        {reading && (
          <section aria-labelledby="arabic-reading-question">
            <h2 id="arabic-reading-question">{reading.question}</h2>
            <p lang="ar" dir="rtl">{reading.sentence}</p>
            <details><summary>בדקו את התשובה</summary><p>{reading.solution}</p></details>
            <Link href="/learn/arabic-rights-close-reading">קריאה מדויקת של סעיף בערבית ותרגומו לעברית</Link>
          </section>
        )}
        {calendar && (
          <section aria-labelledby="calendar-question">
            <h2 id="calendar-question">{calendar.question}</h2>
            <p>{calendar.hint}</p>
            <details><summary>בדקו את החישוב</summary><p>{calendar.solution}</p></details>
            <Link href="/learn/hebrew-cycle-windows">איך סופרים חודשים במעבר בין שני מחזורים?</Link>
          </section>
        )}
        {civics && (
          <section aria-labelledby="civics-case">
            <h2 id="civics-case">{civics.question}</h2>
            <p>{civics.hint}</p>
            <details><summary>בדקו את הנימוק</summary><p>{civics.solution}</p></details>
            <p>
              קראו על <Link href="/learn/students-have-a-say">הזכות להשמיע דעה בבית הספר</Link>.{" "}
              בדף על החצר תתכננו הפסקות לשתי קבוצות. בדף על הפניות תנסחו הודעה בלי לחשוף מי כתב כל פתק.
            </p>
          </section>
        )}
        {space && (
          <section aria-labelledby="space-workshop">
            <h2 id="space-workshop">{space.question}</h2>
            <p>{space.hint}</p>
            <details><summary>בדקו את הפתרון</summary><p>{space.solution}</p></details>
            <p>
              התחילו בשיעור <Link href="/learn/planetary-years">למה שנה בכוכב חמה קצרה משנה בכדור הארץ?</Link>{" "}
              לתרגול על ציר זמן בחרו ביומן התצפית. לזיהוי כוכבי לכת לפי רמזים נסו את דף לוחות השנה.
            </p>
          </section>
        )}
        {study && (
          <section aria-labelledby="study-workshop">
            <h2 id="study-workshop">{study.question}</h2>
            <p>{study.hint}</p>
            <details><summary>בדקו את הפתרון</summary><p>{study.solution}</p></details>
            {Number(grade.slug) <= 6 ? <p>
              התחילו בשיעור <Link href="/learn/make-revision-cards">איך מכינים כרטיסיות חזרה ובודקים מה זוכרים לבד?</Link>{" "}
              תרגלו ניסוח שאלות או השוו בין שני ניסיונות כדי לבחור כרטיסיות לחזרה.
            </p> : Number(grade.slug) >= 10 ? <p>
              התחילו בשיעור <Link href="/learn/evidence-for-revision">איך יודעים על מה לחזור לפני מבחן בתיכון?</Link>{" "}
              נסו את המחוון לבדיקת הסבר או חשבו כיצד לחלק את זמן החזרה לפי שיעור הטעויות.
            </p> : <p>
              התחילו בשיעור <Link href="/learn/recall-and-review">איך בודקים מה זוכרים בלי להציץ בסיכום?</Link>{" "}
              בחרו דף לפי המטרה שלכם. לתכנון זמן נסו לוח חזרות, ולבדיקת התקדמות מלאו יומן טעויות.
            </p>}
          </section>
        )}
        {challenge && (
          <section aria-labelledby="bar-comparison">
            <h2 id="bar-comparison">{challenge.question}</h2>
            <p>{challenge.hint}</p>
            <details><summary>בדקו את הפתרון</summary><p>{challenge.solution}</p></details>
            <p>
              בשיעור <Link href="/learn/paired-bars-comparison">איך משווים זוגות של עמודות</Link> תמצאו דוגמה עם מקרא.
              בחרו דף לתרגול של קריאת ערכים, חישוב הפרשים או בדיקת טענה בעזרת נתונים.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/1/measurement" && (
          <section aria-labelledby="length-workshop">
            <h2 id="length-workshop">איך שתי מדידות של אותו פס נותנות מספרים שונים?</h2>
            <p>
              ציירו פס באורך שש משבצות. הקיפו בכל פעם שתי משבצות יחד. כמה זוגות קיבלתם?
              נסו את אותה בדיקה עם <Link href="/worksheets/length-footprints-g1">צעדי הבובות</Link>.
              אפשר להקריא את המשימות ולענות בציור.
            </p>
            <p>
              השוו בין חפצים בעזרת <Link href="/learn/compare-length-paper-strip">פס נייר מסומן</Link> או תרגלו{" "}
              <Link href="/learn/grade-one-repeat-a-length-unit">מדידה חוזרת באותה יחידה</Link>.
              לתרגול הזמן, ציירו מחוגים בשעה עגולה ואז חצי שעה אחר כך. בדקו מה השתנה בכל מחוג.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/1/math" && (
          <p>
            לתרגול ספירה והשוואה עברו ל<Link href="/worksheets/grades/1/measurement">דפי מדידה וזמן לכיתה א׳</Link>.
            בנו <Link href="/worksheets/length-train-g1">רכבת קוביות</Link> או חפשו{" "}
            <Link href="/worksheets/length-bridge-g1">רווחים וחפיפות בשביל</Link>.
          </p>
        )}
        {path === "/worksheets/grades/3/geometry" && (
          <section aria-labelledby="boundary-or-area">
            <h2 id="boundary-or-area">מה סופרים על השפה ומה סופרים בפנים?</h2>
            <p>
              ציירו על דף משבצות מלבן של שתי שורות ושלוש עמודות. צבעו את שש המשבצות שבתוכו.
              עכשיו עברו בעיפרון על הקו המקיף אותו. ספרתם עשרה קטעים? בשיעור על{" "}
              <Link href="/learn/perimeter-around-the-edge">היקף ושטח</Link> תמצאו דרך לבדוק.
            </p>
            <p>
              בחרו בדף המסגרת לתרגול צלע חסרה או בדף האריחים לחקירה בעזרת ציור.
              בדף הגינות נסו למצוא שני מלבנים שונים שאפשר להקיף באותו חוט.
              בדקו בעזרת פינה של דף נייר אם בכל פינה של המלבן יש זווית ישרה.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/3/math" && (
          <p>
            לתרגול חיבור וחיסור דרך מדידה, עברו ל<Link href="/worksheets/grades/3/geometry">דפי גאומטריה לכיתה ג׳</Link>.
            התחילו ב<Link href="/worksheets/perimeter-ribbon-g3">סרט סביב מסגרת</Link> או עקבו אחר{" "}
            <Link href="/worksheets/perimeter-trail-g3">מסלול הליכה סגור</Link>.
          </p>
        )}
        {path === "/worksheets/grades/1/science" && (
          <section aria-labelledby="plant-activities">
            <h2 id="plant-activities">מה אפשר לגלות על עץ אחד?</h2>
            <p>
              התחילו במפת העץ וציירו את הגזע והענפים. אחר כך פתחו את{" "}
              <Link href="/learn/tree-season-clues">יומן העצים המצויר</Link>{" "}
              ושאלו מה השתנה בין הקיץ לחורף. אם אין ציור של החורף, האם אפשר לדעת מה קרה לעלים?
            </p>
            <p>
              לתרגול בבית בחרו עץ שרואים מהחלון. ציירו אותו היום, כתבו תאריך וחזרו לאותו חלון בעונה אחרת.
              לסיום בדקו <Link href="/learn/plant-roots-hold-and-drink">מה עושים השורשים מתחת לאדמה</Link>.
              אפשר להקריא את ההוראות ולתת לילדים לענות בציור או בעל פה.
            </p>
          </section>
        )}
        {path === "/worksheets/grades/9/holidays" && (
          <section aria-labelledby="festival-choices">
            <h2 id="festival-choices">מתי מתחילה השנה ואיך יודעים שהגיע החג?</h2>
            <p>
              התחילו ב<Link href="/learn/tu-bishvat-mishnah-new-year-trees">ארבעה ראשי שנים במשנה</Link> ובדקו
              למה צריך יותר מתאריך אחד. בשלושת הדפים על ט״ו בשבט תוכלו להבחין בין תאריך לאילן למנהג הנטיעות.
            </p>
            <p>
              המשיכו ל<Link href="/learn/festival-month-messengers">שליחים ומשואות</Link>. בחרו בדף המסלול
              לעבודה בזוגות, ביומן האיתות לבדיקת זמני תגובה או בלוח ניסן כדי לגלות מה קורה כששני כפרים
              מתחילים לספור בימים שונים. לסיום כתבו מסקנה אחת שהמשנה תומכת בה ושאלה שנותרה פתוחה.
            </p>
          </section>
        )}
        <div className="resource-grid">
          {sheets.slice(0, 60).map((w) => (
            <Link key={w.slug} href={"/worksheets/" + w.slug} lang={w.lang}>
              <strong>{w.title}</strong>
              <p>{w.intro}</p>
            </Link>
          ))}
        </div>
        {sheets.length > 60 && (
          <Link href={"/worksheets?" + new URLSearchParams({ band: grade.band, subject: subject.label })}>
            {triangle ? "לכל הדפים במקצוע ובכיתה בקטלוג המלא" : `לכל ${sheets.length} הדפים`} ←
          </Link>
        )}
        {siblings.length > 0 && (
          <>
            <h2>מקצועות נוספים {grade.name}</h2>
            <p className="grade-links">
              {siblings.map((p) => (
                <Link key={p.path} href={p.path}>
                  {p.subject.label}
                </Link>
              ))}
            </p>
          </>
        )}
        {sameSubject.length > 0 && (
          <>
            <h2>{subject.label} בכיתות אחרות</h2>
            <p className="grade-links">
              {sameSubject.map((p) => (
                <Link key={p.path} href={p.path}>
                  {p.grade.name.replace(/^ל/, "")}
                </Link>
              ))}
            </p>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                name: heading + " להדפסה",
                url: SITE + path,
                inLanguage: "he",
                isAccessibleForFree: true,
                mainEntity: {
                  "@type": "ItemList",
                  numberOfItems: Math.min(sheets.length, 60),
                  itemListElement: sheets.slice(0, 60).map((w, n) => ({
                    "@type": "ListItem",
                    position: n + 1,
                    name: w.title,
                    url: SITE + "/worksheets/" + w.slug,
                  })),
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "דפי עבודה", item: SITE + "/worksheets" },
                  { "@type": "ListItem", position: 2, name: grade.name.replace(/^ל/, ""), item: SITE + gradePath(grade) },
                  { "@type": "ListItem", position: 3, name: subject.label, item: SITE + path },
                ],
              },
            ]).replace(/</g, "\\u003c"),
          }}
        />
      </article>
    </SiteFrame>
  );
}

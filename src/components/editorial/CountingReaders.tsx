import { ClubSurvey } from "./ClubSurvey";
import { localePath, type Locale } from "@/lib/i18n/config";
import styles from "./CountingReaders.module.css";

export const countingStory = "boise-graduates-and-awards";

const copy = {
  he: {
    title: "פעילות לכיתה · כמה ילדים נרשמו לחוגים?",
    lead: "בעיתון בית הספר נכתב ש־21 ילדים השתתפו בחוגים. ברשימת חוג הצילום מופיעים 12 שמות, בחוג הכתיבה 9, וחמישה ילדים נרשמו לשניהם. אלה נתונים לדוגמה.",
    task: "ציירו שני עיגולים חופפים. כתבו בחלק המשותף כמה ילדים השתתפו בשני החוגים. כמה השתתפו רק בצילום וכמה רק בכתיבה? נסחו כותרת מדויקת.",
    challenge: "מה המספר הקטן ביותר והגדול ביותר של ילדים שהיו יכולים להשתתף אילו לא ידענו כמה מהם הופיעו בשתי הרשימות?",
    reveal: "בדקו את החישוב ואת הכותרת",
    answer: "שבעה השתתפו רק בצילום וארבעה רק בכתיבה. מוסיפים את חמשת הילדים המשותפים פעם אחת. כותרת אפשרית היא ״16 ילדים, 21 הרשמות״.",
    bounds: "בלי נתון החפיפה, ייתכן שכל התשעה מחוג הכתיבה היו גם בחוג הצילום, ואז יש 12 ילדים. אם אין חפיפה, יש 21.",
    link: "קראו מדוע מספר התעודות בבויסי סטייט גדול ממספר הבוגרים",
  },
  en: {
    title: "Classroom activity · How many pupils joined a club?",
    lead: "Imagine a school paper reports that 21 pupils joined clubs. Photography lists 12 names and writing lists nine. Five pupils signed up for both.",
    task: "Draw two overlapping circles. Start by putting the shared group in the middle. How many joined only photography? Only writing? Rewrite the headline.",
    challenge: "If the paper left out the number who joined both, what would be the smallest and largest possible numbers of pupils?",
    reveal: "Check your figures and headline",
    answer: "Seven joined only photography and four joined only writing. Add the five shared pupils once. A possible headline is “16 pupils, 21 sign-ups”.",
    bounds: "Without the overlap figure, all nine writers might also be photographers, giving 12 pupils. With no overlap, there would be 21.",
    link: "Read why Boise State counted more credentials than graduates",
  },
  ar: {
    title: "نشاط صفي · كم تلميذًا شارك في الأندية؟",
    lead: "تخيّلوا أن صحيفة المدرسة أعلنت مشاركة 21 تلميذًا في الأندية. تضم قائمة نادي التصوير 12 اسمًا وقائمة نادي الكتابة 9 أسماء. سجّل خمسة تلاميذ في الناديين معًا.",
    task: "ارسموا دائرتين متداخلتين وضعوا عدد المشاركين في الناديين في منطقة التقاطع. كم تلميذًا شارك في التصوير وحده؟ وفي الكتابة وحدها؟ اكتبوا عنوانًا أدق.",
    challenge: "لو لم تذكر الصحيفة عدد المسجّلين في الناديين معًا، فما أصغر عدد ممكن للتلاميذ وما أكبر عدد؟",
    reveal: "راجعوا الحساب والعنوان",
    answer: "شارك سبعة في التصوير وحده وأربعة في الكتابة وحدها. نضيف الخمسة المشتركين مرة واحدة. عنوان مقترح هو «16 تلميذًا و21 تسجيلًا».",
    bounds: "من دون معرفة حجم التقاطع، قد يكون كل المشاركين التسعة في الكتابة ضمن نادي التصوير أيضًا، فيكون المجموع 12 تلميذًا. وإذا لم تتقاطع القائمتان، يكون المجموع 21.",
    link: "اقرؤوا لماذا تجاوز عدد الشهادات عدد الخريجين في جامعة بويزي ستيت",
  },
  ru: {
    title: "Задание для класса · Сколько ребят записалось в кружки?",
    lead: "Представьте, что школьная газета сообщила о 21 участнике кружков. В списке фотокружка 12 имён, в списке литературного кружка — 9. Пять ребят записались в оба кружка.",
    task: "Нарисуйте два пересекающихся круга. Сначала впишите в общую часть число тех, кто посещает оба кружка. Сколько ребят выбрали только фотографию? Только литературу? Предложите точный заголовок.",
    challenge: "Каким могло бы быть наименьшее и наибольшее число участников, если бы газета не указала, сколько имён встречается в обоих списках?",
    reveal: "Проверить расчёт и заголовок",
    answer: "Только фотографию выбрали семь человек, только литературу — четыре. Пятерых участников обоих кружков прибавляем один раз. Возможный заголовок — «16 школьников и 21 запись в кружки».",
    bounds: "Без сведений о пересечении списков можно предположить, что все девять литераторов ходят и в фотокружок. Тогда всего 12 участников. Если общих имён нет, их 21.",
    link: "Почему в университете штата Бойсе дипломов и сертификатов больше, чем выпускников",
  },
};

export function CountingReaders({ locale, showStory }: { locale: Locale; showStory: boolean }) {
  const t = copy[locale];
  return <details className={styles.activity}>
    <summary>{t.title}</summary>
    <p>{t.lead}</p>
    <ol><li>{t.task}</li><li>{t.challenge}</li></ol>
    <details>
      <summary>{t.reveal}</summary>
      <p>{t.answer}</p>
      <p>{t.bounds}</p>
    </details>
    <ClubSurvey locale={locale} />
    {showStory && <a href={localePath(locale, "/news/" + countingStory)}>{t.link}</a>}
  </details>;
}

import type { Locale } from "@/lib/i18n/config";
import { readingRatesTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ז–ט. איך משווים פופולריות כשכותרת אחת מופיעה יותר פעמים? בדוגמה דמיונית מאתר בית ספר נספר לכל היותר קליק אחד בכל הצגה. אותו אדם יכול לראות כותרת כמה פעמים.",
    rounds: ["כותרת א", "כותרת ב", "יעד לכותרת ב"],
    records: ["300 הצגות ו־45 קליקים", "120 הצגות ו־30 קליקים", "45 קליקים בסך הכול"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["כמה קליקים בממוצע היו לכל מאה הצגות של כותרת א?", "כמה קליקים בממוצע היו לכל מאה הצגות של כותרת ב?", "בכמה נקודות אחוז שיעור ההקלקות של ב גבוה מזה של א?", "כמה הצגות בסך הכול דרושות לכותרת ב כדי להגיע ליעד אם השיעור נשאר זהה בדיוק?"],
    reasons: ["מחלקים 45 קליקים בשלוש קבוצות של מאה הצגות ומקבלים 15 לכל מאה.", "קליק אחד לכל ארבע הצגות הוא 25 קליקים למאה, אף שכותרת ב קיבלה פחות קליקים בסך הכול.", "מחסרים 15 מ־25 ומקבלים פער של 10 נקודות אחוז. מהקליקים לבדם אי אפשר לדעת כמה אנשים קראו את הכתבה עד הסוף.", "מכפילים 45 בארבע ומקבלים 180 הצגות בסך הכול. כבר היו 120 ולכן נדרשות עוד 60 לפי ההנחה."],
  },
  en: {
    intro: "Grades 7–9. How do we compare popularity when one headline appears more often? In this fictional school news site, each display counts at most one click. One person can see a headline several times.",
    rounds: ["Headline A", "Headline B", "Target for B"],
    records: ["300 displays and 45 clicks", "120 displays and 30 clicks", "45 clicks in total"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["How many clicks did A average per hundred displays?", "How many clicks did B average per hundred displays?", "By how many percentage points did B’s click-through rate exceed A’s?", "How many total displays would B need to reach the target if its rate stayed exactly the same?"],
    reasons: ["Split 45 clicks across three groups of a hundred displays. That gives 15 per hundred.", "One click per four displays gives 25 per hundred, even though B got fewer clicks overall.", "Subtract 15 from 25 for a gap of 10 percentage points. Clicks alone cannot tell us how many people finished the article.", "Multiply 45 by four for 180 total displays. With 120 already recorded, that would mean 60 more."],
  },
  ar: {
    intro: "للصفوف من السابع إلى التاسع. كيف نقارن شعبية عنوانين إذا ظهر أحدهما أكثر من الآخر؟ في هذا المثال الافتراضي من موقع مدرسي نحسب نقرة واحدة على الأكثر لكل ظهور. قد يرى الشخص نفسه العنوان عدة مرات.",
    rounds: ["العنوان أ", "العنوان ب", "الهدف للعنوان ب"],
    records: ["300 ظهور و45 نقرة", "120 ظهورًا و30 نقرة", "45 نقرة إجمالًا"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["ما متوسط عدد النقرات لكل مئة ظهور للعنوان أ؟", "ما متوسط عدد النقرات لكل مئة ظهور للعنوان ب؟", "بكم نقطة مئوية تتجاوز نسبة النقر على العنوان ب نسبة النقر على العنوان أ؟", "ما إجمالي عدد مرات الظهور اللازمة للعنوان ب لبلوغ الهدف إذا بقيت نسبة النقر ثابتة تمامًا؟"],
    reasons: ["نقسم 45 نقرة على ثلاث مجموعات من مئة ظهور فنحصل على 15 نقرة لكل مئة ظهور.", "نقرة واحدة لكل أربع مرات ظهور تعني 25 نقرة لكل مئة ظهور، رغم أن مجموع نقرات ب أقل.", "نطرح 15 من 25 فنجد فرقًا قدره 10 نقاط مئوية. لا تكفي النقرات لمعرفة عدد الأشخاص الذين قرؤوا المقال حتى النهاية.", "نضرب 45 في أربعة فنحصل على 180 ظهورًا إجمالًا. سجّلنا 120 ظهورًا، فيلزم 60 ظهورًا إضافيًا وفق هذا الافتراض."],
  },
  ru: {
    intro: "7–9 классы. Как сравнить популярность заголовков, если один показывали чаще? В вымышленном примере со школьного сайта за один показ учитывают не больше одного клика. Один человек может видеть заголовок несколько раз.",
    rounds: ["Заголовок А", "Заголовок Б", "Цель для Б"],
    records: ["300 показов и 45 кликов", "120 показов и 30 кликов", "Всего 45 кликов"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько кликов в среднем пришлось на сто показов заголовка А?", "Сколько кликов в среднем пришлось на сто показов заголовка Б?", "На сколько процентных пунктов доля переходов у Б выше, чем у А?", "Сколько всего показов потребуется заголовку Б для достижения цели, если доля переходов останется точно такой же?"],
    reasons: ["Делим 45 кликов на три сотни показов. Получаем 15 кликов на сто показов.", "Один клик на четыре показа даёт 25 кликов на сотню, хотя всего кликов у Б меньше.", "Вычитаем 15 из 25. Разница составляет 10 процентных пунктов. По кликам нельзя узнать, сколько человек дочитали статью.", "Умножаем 45 на четыре и получаем 180 показов. Уже было 120 показов, значит, при таком условии нужно ещё 60."],
  },
};

export function ReadingRates({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="reading-rates" title={readingRatesTitle[locale]} text={copy[locale]}
    choices={[["45","15","30","20"],["30","40","25","12"],["10","15","25","40"],["60","120","150","180"]]}
    solutions={[1,2,0,3]} />;
}

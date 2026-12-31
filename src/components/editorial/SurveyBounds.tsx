import type { Locale } from "@/lib/i18n/config";
import { surveyBoundsTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ז–ט. בעקבות הדיון על שירות לקהילה, בדקו דוגמה דמיונית מספרייה. כל מבקר חיפש ספר אחד ויכול היה לענות פעם אחת. נניח שכל מי שענה דיווח במדויק. מה ידוע על מי שלא ענו?",
    rounds: ["מבקרים", "משיבים", "תשובות חיוביות"],
    records: ["50 מבקרים", "30 ענו לסקר", "24 דיווחו שמצאו את הספר"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["איזה אחוז מהמבקרים ענו לסקר?", "איזה אחוז מהמשיבים מצאו את הספר?", "מהו האחוז הנמוך ביותר מכלל המבקרים שייתכן שמצאו את הספר?", "מהו האחוז הגבוה ביותר מכלל המבקרים שייתכן שמצאו את הספר?"],
    reasons: ["מחלקים 30 ב־50 ומכפילים במאה. חסרות 20 תשובות.", "מתוך 30 משיבים, 24 מצאו את הספר. זהו שיעור ההצלחה בקרב המשיבים בלבד.", "אם אף אחד מ־20 המבקרים שלא ענו לא מצא את הספר, רק 24 מתוך 50 הצליחו.", "אם כל 20 המבקרים שלא ענו הצליחו, 44 מתוך 50 מצאו את הספר. בלי מידע נוסף אי אפשר לקבוע שיעור מדויק לכלל המבקרים."],
  },
  en: {
    intro: "Grades 7–9. After reading about community service, consider a fictional library. Each visitor looked for one book and could reply once. Assume everyone who replied reported accurately. What can we tell about those who did not reply?",
    rounds: ["Visitors", "Survey replies", "Yes answers"],
    records: ["50 visitors", "30 replied", "24 reported finding their book"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["What percentage of visitors replied?", "What percentage of respondents found their book?", "What is the lowest possible percentage of all visitors who found their book?", "What is the highest possible percentage of all visitors who found their book?"],
    reasons: ["Divide 30 by 50 and multiply by 100. We lack 20 replies.", "Of the 30 respondents, 24 found their book. This percentage describes only respondents.", "If none of the 20 other visitors found their book, just 24 of 50 succeeded.", "If all 20 other visitors succeeded, 44 of 50 found their book. An exact rate for all visitors needs more evidence."],
  },
  ar: {
    intro: "للصفوف من السابع إلى التاسع. بعد قراءة خبر خدمة المجتمع، تأمّل هذا المثال الافتراضي في مكتبة. بحث كل زائر عن كتاب واحد وكان بإمكانه الإجابة مرة واحدة. نفترض أن كل من أجاب قدّم معلومات دقيقة. ماذا نعرف عمّن لم يجيبوا؟",
    rounds: ["الزوّار", "المجيبون", "الإجابات الإيجابية"],
    records: ["50 زائرًا", "أجاب 30 زائرًا", "قال 24 زائرًا إنهم وجدوا الكتاب"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["ما النسبة المئوية للزوّار الذين أجابوا؟", "ما النسبة المئوية لمن وجدوا الكتاب من بين المجيبين؟", "ما أقل نسبة مئوية ممكنة لمن وجدوا الكتاب من مجموع الزوّار؟", "ما أعلى نسبة مئوية ممكنة لمن وجدوا الكتاب من مجموع الزوّار؟"],
    reasons: ["نقسم 30 على 50 ونضرب في مئة. تنقصنا إجابات 20 زائرًا.", "وجد الكتاب 24 من بين 30 مجيبًا. تصف النسبة المجيبين فقط.", "إذا لم يجد أيّ من الزوّار العشرين الذين لم يجيبوا كتابه، فقد نجح 24 فقط من أصل 50.", "إذا نجح جميع الزوّار العشرين الذين لم يجيبوا، يكون قد وجد الكتاب 44 من أصل 50. نحتاج إلى معلومات إضافية لتحديد النسبة الدقيقة."],
  },
  ru: {
    intro: "7–9 классы. После обсуждения помощи местным жителям рассмотрите вымышленный пример из библиотеки. Каждый посетитель искал одну книгу и мог ответить один раз. Считайте все ответы точными. Что известно о тех, кто не ответил?",
    rounds: ["Посетители", "Ответы на опрос", "Положительные ответы"],
    records: ["50 посетителей", "Ответили 30 человек", "24 человека сообщили, что нашли книгу"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько процентов посетителей ответили на опрос?", "Сколько процентов ответивших нашли книгу?", "Какой наименьший процент всех посетителей мог найти книгу?", "Какой наибольший процент всех посетителей мог найти книгу?"],
    reasons: ["Делим 30 на 50 и умножаем на 100. Не хватает ответов от 20 человек.", "Книгу нашли 24 из 30 ответивших. Процент относится только к этой группе.", "Если никто из 20 не ответивших не нашёл книгу, успеха добились лишь 24 из 50.", "Если все 20 не ответивших нашли книгу, это удалось 44 из 50. Для точного ответа о всех посетителях нужны дополнительные данные."],
  },
};

export function SurveyBounds({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="survey-bounds" title={surveyBoundsTitle[locale]} text={copy[locale]}
    choices={[["30","60","40","80"],["48","60","80","24"],["48","24","60","80"],["80","100","92","88"]]}
    solutions={[1,2,0,3]} />;
}

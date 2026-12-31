import type { Locale } from "@/lib/i18n/config";
import { internCountTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ז–ט. קלמסון הציבה יעד למספר המתמחים. בתוכנית הדמיונית שלנו היעד השנתי הוא 65 תלמידים שונים. כל תלמיד יכול להתמחות פעם אחת בכל מחזור. ציירו שני מעגלים חופפים ורשמו תחילה כמה תלמידים השתתפו בשני המחזורים.",
    rounds: ["מחזור סתיו", "מחזור אביב", "בדיקת הרשימות"],
    records: ["38 תלמידים", "32 תלמידים", "8 תלמידים מופיעים בשתי הרשימות"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["כמה התמחויות הושלמו אם כל תלמיד סיים את כל ההתמחויות שהתחיל?", "כמה תלמידים שונים השתתפו עד סוף האביב?", "כמה תלמידים חדשים חסרים להשגת היעד?", "בקיץ יצטרפו 5 תלמידים. מתוכם 3 כבר השתתפו השנה. כמה תלמידים חדשים עדיין יחסרו?"],
    reasons: ["מחברים 38 ועוד 32. מי שהשתתף פעמיים השלים שתי התמחויות.", "בסתיו בלבד השתתפו 30, באביב בלבד 24 ובשניהם 8. סופרים כל קבוצה פעם אחת.", "השתתפו 62 תלמידים שונים. מחסרים 62 מהיעד השנתי של 65.", "רק 2 מתוך 5 מצטרפים לראשונה. כעת יש 64 תלמידים שונים. עוד תלמיד אחד יספיק להשגת היעד."],
  },
  en: {
    intro: "Grades 7–9. Clemson set a goal for the number of interns. Our fictional school aims to reach 65 different students this year. Each student can take one placement per term. Draw two overlapping circles. Put the students who took part in both terms in the overlap first.",
    rounds: ["Autumn term", "Spring term", "Roster check"],
    records: ["38 students", "32 students", "8 students appear on both lists"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["If everyone finished every placement they started, how many placements were completed?", "How many different students took part by the end of spring?", "How many new students are needed to reach the annual goal?", "Summer brings 5 students, including 3 who already took part this year. How many more new students will the school still need?"],
    reasons: ["Add 38 and 32. A student who attended both terms completed two placements.", "Count 30 in autumn only, 24 in spring only and 8 in both. Each group counts once.", "Compare the 62 different students with the goal of 65. Subtract 62 from 65.", "Only 2 of the 5 are new. That brings the total to 64 different students. One more would meet the goal."],
  },
  ar: {
    intro: "للصفوف من السابع إلى التاسع. حدّدت جامعة كليمسون هدفًا لعدد المتدرّبين. في مثالنا الخيالي تسعى مدرسة إلى إشراك 65 طالبًا مختلفًا خلال العام. يمكن لكل طالب أن يتدرّب مرة واحدة في كل فصل. ارسموا دائرتين متداخلتين واكتبوا أولًا عدد من شاركوا في الفصلين في منطقة التقاطع.",
    rounds: ["فصل الخريف", "فصل الربيع", "مقارنة القائمتين"],
    records: ["38 طالبًا", "32 طالبًا", "تظهر أسماء 8 طلاب في القائمتين معًا"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["إذا أكمل كل طالب كل فترة تدريب بدأها، فكم فترة تدريب اكتملت؟", "كم طالبًا مختلفًا شارك حتى نهاية الربيع؟", "كم طالبًا جديدًا نحتاج لبلوغ الهدف السنوي؟", "سينضم في الصيف 5 طلاب، منهم 3 شاركوا سابقًا هذا العام. كم طالبًا جديدًا سيظلّ ينقصنا؟"],
    reasons: ["نجمع 38 و32. من شارك في الفصلين أكمل فترتَي تدريب.", "شارك 30 في الخريف فقط و24 في الربيع فقط و8 في الفصلين. نحسب كل مجموعة مرة واحدة.", "عدد المشاركين المختلفين 62 والهدف 65. نطرح 62 من 65.", "من بين الخمسة اثنان فقط يشاركان لأول مرة. يصبح المجموع 64 طالبًا مختلفًا ونحتاج إلى طالب جديد واحد."],
  },
  ru: {
    intro: "7–9 классы. Университет Клемсона поставил цель по числу стажёров. В нашем вымышленном примере школа планирует привлечь за год 65 разных учеников. В каждом сезоне ученик может пройти одну стажировку. Нарисуйте два пересекающихся круга. Сначала впишите в общую часть число участников обоих сезонов.",
    rounds: ["Осень", "Весна", "Сверка списков"],
    records: ["38 учеников", "32 ученика", "8 учеников есть в обоих списках"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько стажировок завершено, если каждый ученик закончил все начатые стажировки?", "Сколько разных учеников участвовало к концу весны?", "Сколько новых участников нужно для выполнения годового плана?", "Летом придут 5 учеников. Из них 3 уже участвовали в этом году. Скольких новых участников всё ещё будет не хватать?"],
    reasons: ["Складываем 38 и 32. Ученик, который участвовал в обоих сезонах, прошёл две стажировки.", "Только осенью участвовали 30 учеников, только весной 24, в обоих сезонах 8. Каждую группу считаем один раз.", "В списках 62 разных ученика. Вычитаем 62 из плановых 65.", "Из пяти участников только двое пришли впервые. Получается 64 разных ученика. Для выполнения плана нужен ещё один."],
  },
};

export function InternCount({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="intern-count" title={internCountTitle[locale]} text={copy[locale]}
    choices={[["62","70","78","65"],["54","70","62","78"],["3","5","8","0"],["0","2","3","1"]]}
    solutions={[1,2,0,3]} />;
}

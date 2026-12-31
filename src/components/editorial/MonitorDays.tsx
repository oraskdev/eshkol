import type { Locale } from "@/lib/i18n/config";
import { monitorDaysTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ה–ז. בברקלי תיארו מדידות ניידות ותחנות קבועות בשנת 2017. הדוגמה הכיתתית דמיונית. נניח שכל תחנה מתוכננת למסור ערך אחד בכל יום.",
    rounds: ["אורך קטע כביש במחקר", "תחנות קבועות ומשך המדידה במחקר", "דוגמה כיתתית בלבד"],
    records: ["30 מטרים", "100 תחנות במשך 100 ימים", "מסלול של 450 מטרים. כל אחת מ־3 תחנות החמיצה 4 ימים. כל יתר הנתונים התקבלו."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["לכמה קטעים באורך המקורי מתחלק המסלול ללא חפיפה?", "כמה ערכים יומיים צפויים מכל התחנות יחד אם אין תקלות?", "כמה ערכים יומיים חסרים בדוגמה?", "כמה ערכים התקבלו בפועל בדוגמה?"],
    reasons: ["בכל 30 מטרים מסתיים קטע. מחלקים 450 ב־30 וסופרים קטעים, לא נקודות קצה.", "לכל אחת מ־100 התחנות מתוכננים 100 ערכים יומיים. מכפילים את שני המספרים.", "לכל אחת משלוש התחנות חסרים ארבעה ערכים. גם אם התקלה קרתה באותם ימים סופרים כל תחנה בנפרד.", "מפחיתים 12 מתוך 10000. נתון חסר אינו מדידה של אפס זיהום."],
  },
  en: {
    intro: "Grades 5–7. Berkeley described mobile and fixed monitoring in 2017. For this fictional classroom example, plan for one value per fixed station per day.",
    rounds: ["Road segment in the study", "Fixed monitors and duration in the study", "Classroom example only"],
    records: ["30 meters", "100 monitors for 100 days", "A 450-meter route. Each of 3 monitors missed 4 days. All other readings arrived."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["How many full segments of the original length fit along the route without overlap?", "How many daily values would all the monitors provide without outages?", "How many daily values are missing in the example?", "How many values were received in the example?"],
    reasons: ["Divide 450 by 30. Count stretches of road, not the points separating them.", "Each of 100 monitors would provide 100 daily values. Multiply those counts.", "Each of three monitors lost four values. Even on the same day, each monitor has its own record.", "Subtract 12 from 10000. A missing reading does not mean zero pollution."],
  },
  ar: {
    intro: "للصفوف من الخامس إلى السابع. وصفت جامعة بيركلي قياسات متنقلة وثابتة في عام 2017. في المثال الصفي الخيالي نفترض أن كل محطة ثابتة ترسل قيمة واحدة يوميًا.",
    rounds: ["طول مقطع الطريق في الدراسة", "المحطات الثابتة ومدة القياس في الدراسة", "مثال صفي فقط"],
    records: ["30 مترًا", "100 محطة لمدة 100 يوم", "مسار طوله 450 مترًا. فقدت كل محطة من 3 محطات قراءات 4 أيام. وصلت سائر القراءات."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["كم مقطعًا كاملًا بالطول الأصلي يتسع له المسار من دون تداخل؟", "كم قيمة يومية نتوقع من جميع المحطات معًا من دون أعطال؟", "كم قيمة يومية فُقدت في المثال؟", "كم قيمة وصلت بالفعل في المثال؟"],
    reasons: ["نقسم 450 على 30. نعدّ مقاطع الطريق لا النقاط التي تفصل بينها.", "نتوقع من كل محطة من المحطات المئة 100 قيمة يومية. نضرب عدد المحطات في عدد الأيام.", "فقدت كل محطة من المحطات الثلاث أربع قيم. حتى لو تزامنت الأعطال نعدّ سجل كل محطة على حدة.", "نطرح 12 من 10000. غياب القراءة لا يعني أن مستوى التلوث يساوي صفرًا."],
  },
  ru: {
    intro: "5–7 классы. Университет Беркли описал передвижные и стационарные измерения в 2017 году. В вымышленном учебном примере каждая станция должна передавать одно значение в сутки.",
    rounds: ["Длина участка дороги в исследовании", "Стационарные приборы и срок наблюдения в исследовании", "Только для учебного примера"],
    records: ["30 метров", "100 приборов в течение 100 дней", "Маршрут длиной 450 метров. Каждый из 3 приборов пропустил 4 дня. Все остальные данные поступили."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько целых участков исходной длины помещается на маршруте без перекрытия?", "Сколько суточных значений дали бы все приборы без сбоев?", "Сколько суточных значений пропущено в примере?", "Сколько значений получили в примере?"],
    reasons: ["Разделим 450 на 30. Считаем участки дороги, а не точки между ними.", "От каждого из ста приборов ждём 100 суточных значений. Умножаем число приборов на число дней.", "От каждого из трёх приборов недостаёт четырёх значений. Даже если сбои совпали по времени, у каждого прибора своя запись.", "Вычитаем 12 из 10000. Пропуск не означает, что загрязнение было нулевым."],
  },
};

export function MonitorDays({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="monitor-days" title={monitorDaysTitle[locale]} text={copy[locale]}
    choices={[["14","15","16","30"],["100","200","10000","1000"],["12","7","3","4"],["9996","9997","9980","9988"]]}
    solutions={[1,2,0,3]} />;
}

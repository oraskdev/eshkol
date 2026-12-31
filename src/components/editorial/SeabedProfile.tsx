import type { Locale } from "@/lib/i18n/config";
import { seabedProfileTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ו–ח. באוניברסיטת בויסי סטייט סיפרו על משלחות לחקר קרקעית הים. לפניכם חתך דמיוני לתרגול בכיתה. המרחק נמדד מתחילת המסלול והעומק מפני הים כלפי מטה. סמנו את הנקודות על נייר משובץ.",
    rounds: ["נקודה א", "נקודה ב", "נקודה ג"],
    records: ["מרחק 0 ק״מ, עומק 720 מטרים", "מרחק 3 ק״מ, עומק 840 מטרים", "מרחק 5 ק״מ, עומק 760 מטרים"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["בכמה מטרים גדל העומק מנקודה א לנקודה ב?", "בכמה מטרים עלתה הקרקעית מנקודה ב לנקודה ג?", "בכמה מטרים בממוצע גדל העומק בכל קילומטר בקטע הראשון?", "אם העומק משתנה בקצב קבוע בין ב לג, מה העומק המשוער במטרים במרחק 4 ק״מ מההתחלה?"],
    reasons: ["מחסרים 720 מ־840. ככל שהעומק גדל, הקרקעית נמוכה יותר.", "העומק ירד מ־840 ל־760 מטרים. כשמתקרבים לפני הים הקרקעית עולה.", "מחלקים את השינוי של 120 מטרים באורך הקטע, 3 ק״מ. הממוצע אינו מתאר כל בליטה בדרך.", "הקילומטר הרביעי מסתיים באמצע הקטע השני. מחסרים חצי מ־80 מהעומק בנקודה ב. זו הערכה בהנחה של קצב קבוע. כדי לבדוק אותה צריך למדוד שם."],
  },
  en: {
    intro: "Grades 6–8. Boise State described expeditions to study the ocean floor. Plot these fictional classroom data on squared paper. Measure distance from the start and depth down from the sea surface.",
    rounds: ["Point A", "Point B", "Point C"],
    records: ["Distance 0 km, depth 720 metres", "Distance 3 km, depth 840 metres", "Distance 5 km, depth 760 metres"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["By how many metres does depth increase from A to B?", "How many metres does the seabed rise from B to C?", "What is the average increase in depth in metres per kilometre from A to B?", "If depth changes at a constant rate between B and C, what depth in metres would you estimate at 4 km from the start?"],
    reasons: ["Subtract 720 from 840. A larger depth places the seabed lower.", "Depth falls from 840 to 760 metres. The seabed rises towards the surface.", "Divide the change of 120 metres by the 3 km travelled. The average can hide bumps along the way.", "The 4 km mark is halfway from B to C. Subtract half of 80 from the depth at B. This estimate depends on a steady rate. A sounding there would test it."],
  },
  ar: {
    intro: "للصفوف من السادس إلى الثامن. تحدّثت جامعة بويزي ستيت عن رحلات لدراسة قاع المحيط. ارسموا هذه البيانات الافتراضية على ورق مربّعات. نقيس المسافة من بداية المسار والعمق من سطح البحر نحو الأسفل.",
    rounds: ["النقطة أ", "النقطة ب", "النقطة ج"],
    records: ["المسافة 0 كم، العمق 720 مترًا", "المسافة 3 كم، العمق 840 مترًا", "المسافة 5 كم، العمق 760 مترًا"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["كم مترًا زاد العمق من أ إلى ب؟", "كم مترًا ارتفع القاع من ب إلى ج؟", "ما متوسّط الزيادة في العمق بالأمتار لكل كيلومتر من أ إلى ب؟", "إذا تغيّر العمق بمعدّل ثابت بين ب وج، فما العمق المقدّر بالأمتار على بُعد 4 كم من البداية؟"],
    reasons: ["نطرح 720 من 840. كلما زاد العمق انخفض القاع.", "انخفض العمق من 840 إلى 760 مترًا، أي إن القاع ارتفع نحو السطح.", "نقسم التغيّر البالغ 120 مترًا على مسافة 3 كم. قد يخفي المتوسّط نتوءات في القاع.", "تقع علامة 4 كم في منتصف المسافة بين ب وج. نطرح نصف 80 من العمق عند ب. يعتمد التقدير على ثبات المعدّل ويمكن اختباره بقياس العمق هناك."],
  },
  ru: {
    intro: "6–8 классы. Университет штата в Бойсе рассказал об экспедициях по изучению дна океана. Нанесите вымышленные данные на бумагу в клетку. Расстояние отсчитывайте от начала пути, а глубину — вниз от поверхности моря.",
    rounds: ["Точка А", "Точка Б", "Точка В"],
    records: ["Расстояние 0 км, глубина 720 метров", "Расстояние 3 км, глубина 840 метров", "Расстояние 5 км, глубина 760 метров"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["На сколько метров увеличилась глубина от А до Б?", "На сколько метров поднялось дно от Б до В?", "На сколько метров в среднем увеличивалась глубина за километр от А до Б?", "Предположим, что от Б до В глубина меняется равномерно. Какую глубину в метрах можно ожидать в 4 км от начала пути?"],
    reasons: ["Вычитаем 720 из 840. Чем больше глубина, тем ниже дно.", "Глубина уменьшилась с 840 до 760 метров. Дно поднялось ближе к поверхности.", "Делим перепад в 120 метров на длину участка в 3 км. Среднее значение может скрывать неровности дна.", "Отметка 4 км находится посередине между Б и В. Вычитаем половину 80 из глубины в точке Б. Оценка предполагает равномерное изменение. Её можно проверить замером в этой точке."],
  },
};

export function SeabedProfile({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="seabed-profile" title={seabedProfileTitle[locale]} text={copy[locale]}
    choices={[["40","120","840","1560"],["40","120","80","760"],["40","60","120","280"],["720","760","820","800"]]}
    solutions={[1,2,0,3]} />;
}

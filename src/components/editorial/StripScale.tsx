import type { Locale } from "@/lib/i18n/config";
import { stripScaleTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ו–ח. לפי אוניברסיטת אקסטר, כמות הדנ״א בדבקון גדולה מפי 30 מכמות הדנ״א בגנום האנושי. נייצג כמויות באורך של פס נייר. אורכי הפסים הם דוגמאות לכיתה.",
    rounds: ["פס הייחוס בדגם א", "פס הייחוס בדגם ב", "פסים לבחירה בדגם ב"],
    records: ["4 מ״מ", "5 מ״מ", "148, 150, 151, 160, 200 מ״מ"],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
    questions: ["דגם א. מה אורך הפס במ״מ שמייצג בדיוק פי 30 מכמות הייחוס?", "בדגם א משתמשים רק במילימטרים שלמים. מה האורך הקטן ביותר במ״מ שמתאים למילים ״יותר מפי 30״?", "בדגם ב, כמה מהפסים ברשימה מתאימים להשוואה שפרסמה האוניברסיטה?", "פי כמה ארוך הפס של 160 מ״מ מפס הייחוס בדגם ב?"],
    reasons: ["מכפילים 4 ב־30. פס באורך הזה מגיע בדיוק לגבול.", "המילה ״יותר״ מוציאה את 120 מהטווח. המילימטר השלם הבא הוא הראשון שמתאים.", "בדגם ב הגבול הוא 150 מ״מ. רק הפסים באורך 151, 160 ו־200 מ״מ עוברים אותו.", "מחלקים 160 ב־5. זה יחס אפשרי בדגם. מההשוואה לבדה אי אפשר לדעת את היחס המדויק בטבע."],
  },
  en: {
    intro: "Grades 6–8. Exeter reports that mistletoe has more than 30 times as much DNA as the human genome. Represent the amounts with paper strips. The lengths below are classroom examples.",
    rounds: ["Reference strip in model A", "Reference strip in model B", "Strips to test in model B"],
    records: ["4 mm", "5 mm", "148, 150, 151, 160, 200 mm"],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
    questions: ["In model A, how many millimetres represent exactly 30 times the reference amount?", "Using whole millimetres in model A, what is the shortest length in mm that fits ‘more than 30 times’?", "In model B, how many listed strips fit the university’s comparison?", "How many times as long as the reference strip in model B is the 160 mm strip?"],
    reasons: ["Multiply 4 by 30. A strip this long reaches the boundary exactly.", "‘More than’ excludes 120. Move up to the next whole millimetre.", "The new boundary is 150 mm. Only 151, 160 and 200 mm exceed it.", "Divide 160 by 5. That ratio works in the model. The comparison alone cannot tell us the exact ratio in nature."],
  },
  ar: {
    intro: "للصفوف من السادس إلى الثامن. أفادت جامعة إكستر بأن كمية الحمض النووي في نبات الهدال تزيد على 30 ضعف كميته في الجينوم البشري. نمثّل الكميات بأشرطة ورقية بأطوال افتراضية.",
    rounds: ["الشريط المرجعي في النموذج أ", "الشريط المرجعي في النموذج ب", "الأشرطة المقترحة للنموذج ب"],
    records: ["4 مم", "5 مم", "148، 150، 151، 160، 200 مم"],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
    questions: ["في النموذج أ، ما طول الشريط بالمليمترات الذي يمثّل 30 ضعف الكمية المرجعية بالضبط؟", "في النموذج أ نستخدم مليمترات كاملة فقط. ما أقصر طول بالمليمترات يحقّق شرط «أكثر من 30 ضعفًا»؟", "في النموذج ب، كم شريطًا من القائمة يحقّق المقارنة التي نشرتها الجامعة؟", "كم مرة يساوي طول الشريط البالغ 160 مم طول الشريط المرجعي في النموذج ب؟"],
    reasons: ["نضرب 4 في 30 فنصل إلى الحدّ بالضبط.", "تستبعد عبارة «أكثر من» الطول 120 مم. ننتقل إلى المليمتر الكامل التالي.", "الحدّ الجديد هو 150 مم. وحدها الأطوال 151 و160 و200 مم تتجاوزه.", "نقسم 160 على 5. هذه نسبة ممكنة في النموذج. لا تكفي المقارنة وحدها لمعرفة النسبة الدقيقة في الطبيعة."],
  },
  ru: {
    intro: "6–8 классы. По данным Эксетерского университета, у омелы более чем в 30 раз больше ДНК, чем в геноме человека. Покажем количество ДНК длиной бумажных полосок. Длины подобраны для задачи.",
    rounds: ["Исходная полоска в модели А", "Исходная полоска в модели Б", "Полоски для модели Б"],
    records: ["4 мм", "5 мм", "148, 150, 151, 160, 200 мм"],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
    questions: ["Сколько миллиметров в модели А соответствует ровно 30 исходным количествам?", "В модели А используем только целые миллиметры. Какая наименьшая длина в мм подходит под условие «более чем в 30 раз»?", "Сколько полосок из списка в модели Б подходят под сравнение университета?", "Во сколько раз полоска длиной 160 мм длиннее исходной полоски в модели Б?"],
    reasons: ["Умножаем 4 на 30 и получаем точную границу.", "Слова «более чем» исключают 120. Берём следующее целое число миллиметров.", "Новая граница равна 150 мм. Её превышают только 151, 160 и 200 мм.", "Делим 160 на 5. Это один из возможных вариантов модели. Из сравнения нельзя узнать точное соотношение в природе."],
  },
};

export function StripScale({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="strip-scale" title={stripScaleTitle[locale]} text={copy[locale]}
    choices={[["34","120","121","150"],["120","124","121","119"],["3","4","5","2"],["30","40","155","32"]]}
    solutions={[1,2,0,3]} />;
}

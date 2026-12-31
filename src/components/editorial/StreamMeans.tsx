"use client";

import { NumericActivity } from "./NumericActivity";
import type { Locale } from "@/lib/i18n/config";
import { streamMeansTitle } from "@/lib/editorial/news-activities";

const copy = {
  he: {
    intro: "תרגיל לכיתות ז׳–ט׳. במחקר המתואר בכתבה נמצא קשר שונה בכל עיר. כאן נשתמש בנתונים דמיוניים על ריכוז פחמן אורגני מומס בנחלים, במיליגרמים לליטר. בכל עיר נמדד אתר אחד ליד בתים חדשים ואתר אחד ליד בתים ותיקים.",
    rounds: ["עיר א", "עיר ב", "איך משווים?"],
    records: ["ליד בתים חדשים 8, ליד בתים ותיקים 4.", "ליד בתים חדשים 2, ליד בתים ותיקים 6.", "בכל השוואה חשבו את הערך ליד הבתים הוותיקים פחות הערך ליד הבתים החדשים. לכל אתר משקל שווה."],
    questions: ["מה ההפרש בעיר א, כולל הסימן?", "מה ההפרש בעיר ב, כולל הסימן?", "מה ממוצע שתי המדידות ליד הבתים הוותיקים?", "מה ההפרש בין ממוצע האתרים ליד הבתים הוותיקים לממוצע האתרים ליד הבתים החדשים?"],
    reasons: ["בעיר א מחסרים 8 מ־4. הריכוז ליד הבתים הוותיקים נמוך ב־4.", "בעיר ב מחסרים 2 מ־6. הריכוז ליד הבתים הוותיקים גבוה ב־4.", "מחברים 4 ו־6 ומחלקים בשני אתרים. הממוצע הוא 5.", "גם הממוצע ליד הבתים החדשים הוא 5, כי 8 ועוד 2 הם 10. ההפרשים ההפוכים התקזזו. כדאי להציג כל עיר בנפרד. המדידות לבדן אינן מוכיחות שגיל הבתים גרם להבדל."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Grades 7–9. The study in the article found different patterns across cities. Use these fictional readings of dissolved organic carbon in streams, in milligrams per litre. Each city has one site near newer homes and one near older homes.",
    rounds: ["City A", "City B", "How to compare"],
    records: ["Near newer homes 8, near older homes 4.", "Near newer homes 2, near older homes 6.", "Subtract the reading near newer homes from the reading near older homes. Give each site equal weight."],
    questions: ["What is the signed difference in City A?", "What is the signed difference in City B?", "What is the mean of the two readings near older homes?", "What is the mean near older homes minus the mean near newer homes across both cities?"],
    reasons: ["Subtract 8 from 4. The reading near older homes is 4 lower in City A.", "Subtract 2 from 6. The reading near older homes is 4 higher in City B.", "Add 4 and 6 and divide by two sites to get 5.", "The mean near newer homes is also 5 because 8 plus 2 is 10. The opposite differences cancel out. Show each city separately. The readings alone cannot establish that housing age caused the differences."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "No answer yet",
  },
  ar: {
    intro: "تمرين للصفوف من السابع إلى التاسع. وجدت الدراسة الواردة في الخبر أن العلاقة تختلف بين المدن. نستخدم هنا قياسات افتراضية لتركيز الكربون العضوي المذاب في مياه الجداول بالميليغرام لكل لتر. في كل مدينة موقع قرب منازل حديثة وآخر قرب منازل قديمة.",
    rounds: ["المدينة أ", "المدينة ب", "طريقة المقارنة"],
    records: ["قرب المنازل الحديثة 8 وقرب القديمة 4.", "قرب المنازل الحديثة 2 وقرب القديمة 6.", "اطرحوا قيمة الموقع القريب من المنازل الحديثة من قيمة الموقع القريب من المنازل القديمة. أعطوا كل موقع الوزن نفسه."],
    questions: ["ما الفرق في المدينة أ مع مراعاة الإشارة؟", "ما الفرق في المدينة ب مع مراعاة الإشارة؟", "ما متوسط القراءتين قرب المنازل القديمة؟", "عند جمع بيانات المدينتين، كم نحصل إذا طرحنا متوسط المواقع قرب المنازل الحديثة من متوسط المواقع قرب المنازل القديمة؟"],
    reasons: ["نطرح 8 من 4. التركيز قرب المنازل القديمة أقل بمقدار 4 في المدينة أ.", "نطرح 2 من 6. التركيز قرب المنازل القديمة أعلى بمقدار 4 في المدينة ب.", "نجمع 4 و6 ونقسم المجموع على عدد الموقعين فنحصل على 5.", "متوسط القراءتين قرب المنازل الحديثة هو 5 أيضًا لأن مجموع 8 و2 هو 10. ألغى الفرقان المتعاكسان أحدهما الآخر. من المفيد عرض كل مدينة على حدة. هذه القياسات وحدها لا تثبت أن عمر المنازل سبب الاختلاف."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "حاول مجددًا", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع الإجابة", missing: "لم تختر إجابة بعد",
  },
  ru: {
    intro: "Задание для 7–9 классов. В исследовании из статьи связь оказалась разной в разных городах. Здесь приведены вымышленные значения концентрации растворённого органического углерода в воде ручьёв в миллиграммах на литр. В каждом городе один участок рядом с новыми домами и один рядом со старыми.",
    rounds: ["Город А", "Город Б", "Правило сравнения"],
    records: ["У новых домов 8, у старых 4.", "У новых домов 2, у старых 6.", "Из значения у старых домов вычтите значение у новых. У каждого участка одинаковый вес."],
    questions: ["Чему равна разность в городе А с учётом знака?", "Чему равна разность в городе Б с учётом знака?", "Каково среднее двух значений у старых домов?", "Если объединить данные городов, чему равно среднее у старых домов минус среднее у новых?"],
    reasons: ["Из 4 вычитаем 8. В городе А концентрация у старых домов на 4 меньше.", "Из 6 вычитаем 2. В городе Б концентрация у старых домов на 4 больше.", "Складываем 4 и 6 и делим на число участков. Получаем 5.", "У новых домов среднее тоже равно 5, ведь сумма 8 и 2 равна 10. Противоположные разности компенсируют друг друга. Полезно показать каждый город отдельно. Сами измерения не доказывают, что причина различий в возрасте домов."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Начать заново", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Ответ не выбран",
  },
} satisfies Record<Locale, object>;

const choices = [
  ["4", "12", "−4", "−8"],
  ["4", "−4", "8", "3"],
  ["10", "4", "6", "5"],
  ["−4", "0", "4", "5"],
];
const key = [2, 0, 3, 1];

export function StreamMeans({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="stream-means" title={streamMeansTitle[locale]} text={copy[locale]} choices={choices} solutions={key} />;
}

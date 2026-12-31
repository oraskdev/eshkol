"use client";

import type { Locale } from "@/lib/i18n/config";
import { lightEnergyTitle } from "@/lib/editorial/news-activities";
import { NumericActivity } from "./NumericActivity";

const copy = {
  he: {
    intro: "כיתות ח–י. אלה נתוני הדמיה שהמצאנו. בכל בדיקה מקרינים דגמי אור וסופרים כמה מהם עברו אותו מבחן חדות. הספק ממוצע בוואט שווה לאנרגיה בג׳ול חלקי הזמן בשניות. נניח שכל חזרה נותנת בדיוק אותן תוצאות.",
    rounds: ["בדיקה א", "בדיקה ב", "בדיקה ג"],
    records: ["24 ג׳ול ב־4 שניות. 80 מתוך 100 דגמים עברו.", "27 ג׳ול ב־3 שניות. 90 מתוך 120 דגמים עברו.", "27 ג׳ול ב־3 שניות. 108 מתוך 120 דגמים עברו."],
    questions: ["מה ההספק הממוצע בבדיקה א בוואט?", "כמה דגמים בשנייה בממוצע עברו את מבחן החדות בבדיקה ב?", "איזה אחוז מהדגמים עברו בבדיקה ג?", "דרושים 540 דגמים שעברו. כמה ג׳ול נחסוך אם נחזור על בדיקה ג במקום על בדיקה ב?"],
    reasons: ["מחלקים 24 ג׳ול ב־4 שניות ומקבלים 6 ואט.", "סופרים רק את 90 הדגמים שעברו ומחלקים ב־3 שניות.", "מחלקים 108 ב־120 ומכפילים ב־100. מתקבלים 90 אחוזים.", "בבדיקה ב נדרשות 6 חזרות ובבדיקה ג רק 5. נחסכת חזרה אחת של 27 ג׳ול, אף שההספק זהה."],
    pick: "בחרו תשובה", check: "בדיקת תשובות", reset: "ניסיון נוסף", score: "תשובות נכונות", key: "פתרון והסבר", right: "נכון", retry: "בדקו שוב", missing: "טרם נבחרה תשובה",
  },
  en: {
    intro: "Grades 8–10. These are invented trials. Each display projects light patterns that face the same sharpness test. Average power in watts equals energy in joules divided by time in seconds. Assume that each repeat gives identical results.",
    rounds: ["Trial A", "Trial B", "Trial C"],
    records: ["24 joules in 4 seconds. 80 of 100 patterns passed.", "27 joules in 3 seconds. 90 of 120 patterns passed.", "27 joules in 3 seconds. 108 of 120 patterns passed."],
    questions: ["What was the average power in watts in A?", "In B, how many patterns passed per second on average?", "What percentage of patterns passed in C?", "You need 540 passing patterns. How many joules do you save by repeating C instead of B?"],
    reasons: ["Divide 24 joules by 4 seconds to get 6 watts.", "Count only the 90 passing patterns and divide by 3 seconds.", "Divide 108 by 120 and multiply by 100 to get 90 percent.", "B takes 6 runs and C takes 5. You save one 27-joule run even though both draw the same average power."],
    pick: "Choose an answer", check: "Check answers", reset: "Try again", score: "Correct answers", key: "Worked answers", right: "Correct", retry: "Check again", missing: "Choose an answer",
  },
  ar: {
    intro: "للصفوف من الثامن إلى العاشر. هذه تجارب افتراضية. نعرض أنماطًا ضوئية ونطبّق عليها اختبار الوضوح نفسه. نحسب متوسط القدرة بالواط بقسمة الطاقة بالجول على الزمن بالثواني. نفترض أن النتائج تتكرر بدقة في كل مرة.",
    rounds: ["التجربة أ", "التجربة ب", "التجربة ج"],
    records: ["24 جول خلال 4 ثوانٍ. نجح 80 نمطًا من أصل 100.", "27 جول خلال 3 ثوانٍ. نجح 90 نمطًا من أصل 120.", "27 جول خلال 3 ثوانٍ. نجح 108 أنماط من أصل 120."],
    questions: ["ما متوسط القدرة بالواط في التجربة أ؟", "في التجربة ب، كم نمطًا اجتاز الاختبار في الثانية في المتوسط؟", "ما النسبة المئوية للأنماط الناجحة في التجربة ج؟", "نحتاج إلى 540 نمطًا ناجحًا. كم جولًا نوفر إذا كررنا التجربة ج بدلًا من ب؟"],
    reasons: ["نقسم 24 جول على 4 ثوانٍ فنحصل على 6 واط.", "نعدّ فقط الأنماط الناجحة وعددها 90 ثم نقسم على 3 ثوانٍ.", "نقسم 108 على 120 ونضرب الناتج في 100 فنحصل على 90 بالمئة.", "نحتاج إلى 6 مرات للتجربة ب و5 مرات للتجربة ج. نوفر طاقة تجربة واحدة، أي 27 جولًا، رغم تساوي متوسط القدرة."],
    pick: "اختر إجابة", check: "تحقّق من الإجابات", reset: "محاولة أخرى", score: "الإجابات الصحيحة", key: "الإجابات مع الشرح", right: "صحيح", retry: "راجع إجابتك", missing: "اختر إجابة",
  },
  ru: {
    intro: "8–10 классы. Данные вымышлены. Световые узоры проверяют на чёткость по одному и тому же критерию. Чтобы найти среднюю мощность в ваттах, разделите энергию в джоулях на время в секундах. При повторе результаты точно воспроизводятся.",
    rounds: ["Опыт А", "Опыт Б", "Опыт В"],
    records: ["24 Дж за 4 секунды. Проверку прошли 80 узоров из 100.", "27 Дж за 3 секунды. Проверку прошли 90 узоров из 120.", "27 Дж за 3 секунды. Проверку прошли 108 узоров из 120."],
    questions: ["Какова средняя мощность в ваттах в опыте А?", "Сколько узоров в среднем за секунду прошли проверку в опыте Б?", "Сколько процентов узоров прошли проверку в опыте В?", "Нужно 540 чётких узоров. Сколько джоулей сэкономим, если будем повторять опыт В вместо опыта Б?"],
    reasons: ["Делим 24 Дж на 4 секунды и получаем 6 Вт.", "Берём только 90 чётких узоров и делим на 3 секунды.", "Делим 108 на 120 и умножаем на 100. Получаем 90 процентов.", "Опыт Б придётся провести 6 раз, а опыт В всего 5 раз. При одинаковой средней мощности экономим энергию одного опыта, 27 Дж."],
    pick: "Выберите ответ", check: "Проверить ответы", reset: "Ещё раз", score: "Верных ответов", key: "Ответы с пояснениями", right: "Верно", retry: "Проверьте ещё раз", missing: "Выберите ответ",
  },
};

export function LightEnergy({ locale }: { locale: Locale }) {
  return <NumericActivity anchor="light-energy" title={lightEnergyTitle[locale]} text={copy[locale]}
    choices={[["4","6","24","96"],["30","40","90","120"],["12","75","90","108"],["0","18","27","135"]]}
    solutions={[1,0,2,2]} />;
}
